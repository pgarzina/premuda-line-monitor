# Premuda Line Monitor — visual workflow guide

> **Purpose:** a browser-friendly map of how the n8n workflow turns official TP Line 9401 notices into human-approved updates on premuda.hr.
>
> **Reference:** `Premuda - Line Status Monitor (3).json` (39 nodes, 31 reachable from the triggers), uploaded on 16 November 2026, plus later changes confirmed in the chat. This is **not a live n8n diagram**. It will need updating when the workflow changes.

## 1. The whole idea in one picture

```mermaid
flowchart LR
    A["1. Fetch official TP Line notices"] --> B["2. Compare with last saved snapshot"]
    B --> C{"Any website change?"}
    C -->|No| Z["Stop — nothing changed"]
    C -->|Yes| D{"Jev: relevant change for 9401?"}
    D -->|Unrelated| F["Save new snapshot, no announcement"]
    D -->|Unclear| R["Stop for manual review"]
    D -->|Relevant| E["3. Extract new notices and deduplicate"]
    E --> H[("premuda_line_announcements")]
    H --> I["4. Gmail human approval"]
    I --> J{"Approved?"}
    J -->|No| K["Record rejection, do not publish"]
    J -->|Yes| L["5. Render safe HTML and update WordPress"]
    B -. "reads" .-> S[("premuda_line_state")]
    F -. "writes" .-> S
    E -. "after safe processing" .-> S
    classDef snapshot fill:#ddf1ff,stroke:#16639e,color:#173957;
    classDef announcements fill:#e8e7fe,stroke:#5546aa,color:#363066;
    classDef stop fill:#fff0ef,stroke:#ab4141,color:#713333;
    class S snapshot;
    class H announcements;
    class R,K,Z stop;
```

**Core idea:** the snapshot table answers *“Did the source change?”*; the announcements table answers *“Have we handled this specific notice?”*. Neither alone tells us that a ferry is currently sailing.

**Important:** the `NO_RELEVANT_CHANGE → Update Snapshot` link is an intended fix that had **not been confirmed** in the last export. The sketch above illustrates the **target MVP behavior**.

## 2. The two Data Tables

```mermaid
flowchart TB
    WEB["TP Line official status page"] --> EX["HTML → pageText"]
    EX --> COMP["Compare Snapshots"]
    STATE[("premuda_line_state")] -->|"read previous pageText"| COMP
    COMP -->|"changed text"| JEV["TypeSafe AI1 / Jev"]
    JEV -->|"new or modified 9401 notice"| PREP["Prepare Premuda Event"]
    PREP --> DEDUP["Find Missing Premuda Events"]
    EVENTS[("premuda_line_announcements")] -->|"read stored eventKeys"| DEDUP
    DEDUP -->|"new event only"| INS["Insert Missing Premuda Events"]
    INS -->|"write event row"| EVENTS
    JEV -->|"unrelated change (planned)"| UP["Update Snapshot"]
    INS -->|"after successful batch validation"| UP
    UP -->|"write pageText / hash"| STATE
    EVENTS -->|"event selected for approval"| MAIL["Approve Premuda Notice"]
    MAIL --> DECISION["Save Approval Decision"]
    DECISION -->|"approvalStatus update"| EVENTS
    DECISION -->|"approved event only"| WP["Build WordPress Content → Update a page"]
    classDef snapshot fill:#ddf1ff,stroke:#16639e,color:#173957;
    classDef announcements fill:#e8e7fe,stroke:#5546aa,color:#363066;
    class STATE snapshot;
    class EVENTS announcements;
```

| | `premuda_line_state` | `premuda_line_announcements` |
|---|---|---|
| **Stores** | The **last saved webpage snapshot** | A **record for each detected announcement** |
| **Typical number of rows** | One row for `TPLine-9401` | Many rows over time |
| **Important fields** | `lineKey`, `pageText`, `pageHash`, `lastCheckedAt` | `eventKey`, `operator`, `line`, `status`, `announcementText`, `approvalStatus`, `sourceUrl`, `detectedAt` |
| **Read by** | `Get Previous Snapshot` | `Get Stored Premuda Events`, `Get Stored Premuda Events (Verify)` |
| **Written by** | `Update Snapshot` | `Insert Missing Premuda Events`, `Save Approval Decision` |
| **Why** | Avoid repeatedly processing an unchanged page | Avoid duplicate notices and track approvals/rejections |

## 3. How the current n8n nodes connect

This is the structure **of the uploaded export**, omitting the eight disconnected legacy nodes. Later editor changes may make it shorter.

```mermaid
flowchart TD
    T["Manual Trigger / Schedule Trigger"] --> HTTP["HTTP Request"] --> HTML["HTML"]
    HTML --> GPS["Get Previous Snapshot"] --> CMP["Compare Snapshots"]
    CMP --> FIRST{"Is First Snapshot?"}
    FIRST -->|Yes| FS["First Snapshot Requires Review"]
    FIRST -->|No| CHANGED{"Has Page Changed?"}
    CHANGED -->|No| END["Done"]
    CHANGED -->|Yes| AI{"TypeSafe AI1 / Jev"}
    AI -->|"NEEDS_REVIEW"| REVIEW["Stop - Needs Review"]
    AI -->|"NO_RELEVANT_CHANGE"| PENDING["No connection in export"]
    AI -->|"RELEVANT_CHANGE"| PREP["Prepare Premuda Event"]
    PREP --> COLLECT["Collect Premuda Events"] --> STORED["Get Stored Premuda Events"]
    STORED --> FIND["Find Missing Premuda Events"] --> MISSING{"Has Missing Premuda Events?"}
    MISSING -->|Yes| EXPAND["Expand Missing Premuda Events"] --> INSERT["Insert Missing Premuda Events"]
    MISSING -->|No| VERIFYGET["Get Stored Premuda Events (Verify)"]
    INSERT --> VERIFYGET
    VERIFYGET --> VERIFY["Verify Complete Premuda Batch"] --> ALL{"All Premuda Events Stored?"}
    ALL -->|No| FAIL["Stop - Incomplete Batch"]
    ALL -->|Yes| GUARD["Snapshot Update Guard"] --> SAFE{"Safe to Update Snapshot?"}
    SAFE -->|Yes| SNAPWRITE["Update Snapshot"]
    SAFE -->|Yes| CAND["Prepare Approval Candidates"] --> GMAIL["Approve Premuda Notice"]
    GMAIL --> SAVE["Save Approval Decision"] --> APPROVED{"Approved for WordPress?"}
    APPROVED -->|No| REJECT["Done — not published"]
    APPROVED -->|Yes| BUILD["Build WordPress Content"] --> WP["Update a page"]
    classDef storage fill:#e8e7fe,stroke:#5546aa;
    classDef snapshot fill:#ddf1ff,stroke:#16639e;
    classDef stop fill:#fff0ef,stroke:#ab4141;
    class STORED,FIND,INSERT,VERIFYGET,SAVE storage;
    class GPS,SNAPWRITE snapshot;
    class FS,REVIEW,PENDING,FAIL stop;
```

**Reading the long middle section:** the nodes from `Collect Premuda Events` to `Verify Complete Premuda Batch` support **multiple new notices in one website update** (e.g. both 13 and 14 November) while avoiding duplicate rows.

## 4. Four concrete examples

| What happens on TP Line's page? | Expected behavior |
|---|---|
| New cancellation for **13.11.2026** | New event → save once → Gmail approval → publish only if approved |
| **14.11.2026** added while 13.11 stays | New event for 14.11; do not re-send the unchanged 13.11 notice |
| Only route **9608** changes | Jev says `NO_RELEVANT_CHANGE`; checkpoint new page (connection pending in export); no Gmail email |
| Cancellation **disappears** without a clear restoration notice | `NEEDS_REVIEW`; do **not** infer that service is restored |

## 5. What is verified, planned, or still missing

- **Confirmed from current editor:** `Build WordPress Content` runs **Once for Each Item**. `Update a page` is **disabled**, and its Content field is in Expression mode (`{{ $json.content }}`).
- **From the last export:** workflow was **inactive**, Schedule Trigger was set to **every 30 minutes** in `Europe/Zagreb`; `Insert Missing Premuda Events`, `Update Snapshot`, `Approve Premuda Notice`, and `Save Approval Decision` were disabled; `Prepare Premuda Event` still included `IS_SIMULATION = true`.
- **Discussed but not yet confirmed in a new export:** delete disconnected legacy nodes, manually seed the snapshot and remove the first-snapshot gate, restrict HTML extraction to `section.content`, remove test/simulation logic, connect Jev's `NO_RELEVANT_CHANGE` to `Update Snapshot`.
- **Needs a controlled end-to-end check:** Gmail response must update the **correct** announcement and pass its data into the WordPress approval gate. A failed Gmail send after storage must not permanently strand a pending notice.
- **Scope of current automatic publishing:** `Prepare Premuda Event` and downstream guards mainly support **confirmed interruptions**. A disappeared cancellation, delay, resumption or modified notice needs manual handling or a carefully added rule. The HTML builder currently **replaces page content with one approved notice**, so multiple simultaneous active notices need attention before public launch.

**Goal for MVP:** one correct official interruption → one persisted unique notice → one human approval → one safe WordPress update. Keep public posting off until that complete path is verified.

---

*This document is deliberately visual and beginner-friendly, rather than a complete n8n specification. Update it when the current workflow JSON changes.*
