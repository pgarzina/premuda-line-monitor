# Premuda Line Monitor — visual workflow guide

> **Purpose:** a browser-friendly map of how the n8n workflow turns official TP Line 9401 notices into human-approved updates on premuda.hr.
>
> **Reference:** `Premuda - Line Status Monitor (1)(1).json`, latest user upload on 16 November 2026. **31 nodes total**, including two sticky notes and a disconnected, disabled Schedule Trigger. This is an export, not a live n8n view.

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

**Important:** `NO_RELEVANT_CHANGE → Update Snapshot` is now wired in the export, but the snapshot writer remains disabled. The high-level sketch illustrates **intended behavior after enabling the relevant nodes**, not an already-live monitor.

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

This is the **actual connected logic in the latest export**. The Schedule Trigger is currently **disabled and disconnected** (the manual trigger is connected).

```mermaid
flowchart TD
    T["Manual Trigger"] --> HTTP["HTTP Request"] --> HTML["HTML"]
    SCHEDULE["Schedule Trigger (disabled/disconnected)"]
    HTML --> GPS["Get Previous Snapshot"] --> CMP["Compare Snapshots"]
    CMP --> CHANGED{"Has Page Changed?"}
    CHANGED -->|No| END["Done"]
    CHANGED -->|Yes| AI{"TypeSafe AI1 / Jev"}
    AI -->|"NEEDS_REVIEW"| REVIEW["Stop - Needs Review"]
    AI -->|"NO_RELEVANT_CHANGE"| SNAPWRITE["Update Snapshot (disabled)"]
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
    class REVIEW,FAIL stop;
```

**Reading the long middle section:** the nodes from `Collect Premuda Events` to `Verify Complete Premuda Batch` support **multiple new notices in one website update** (e.g. both 13 and 14 November) while avoiding duplicate rows.

## 4. Four concrete examples

| What happens on TP Line's page? | Expected behavior |
|---|---|
| New cancellation for **13.11.2026** | New event → save once → Gmail approval → publish only if approved |
| **14.11.2026** added while 13.11 stays | New event for 14.11; do not re-send the unchanged 13.11 notice |
| Only route **9608** changes | Jev says `NO_RELEVANT_CHANGE`; checkpoint new page (connection pending in export); no Gmail email |
| Cancellation **disappears** without a clear restoration notice | `NEEDS_REVIEW`; do **not** infer that service is restored |

## 5. Latest export status and what is still open

- **Confirmed in latest export:** The previous eight legacy nodes and first-snapshot branch are gone. The HTML selector is `section.content`; test/simulation flags and TEST- event keys are gone. No pinned data. `NO_RELEVANT_CHANGE → Update Snapshot` is connected.
- **Workflow inactive:** manual trigger is wired, but the separate 30-minute Schedule Trigger is **disabled and disconnected**. Its exported interval array also contains an extra blank entry; remove that before later activation.
- **Four important switches:** `Insert Missing Premuda Events` is **enabled**; `Update Snapshot`, `Approve Premuda Notice`, `Save Approval Decision`, and `Update a page` are **disabled**. **Do not run the changed-notice branch in this state**: the insert may persist a pending notice with no email, making later deduplication skip it.
- **Review `Compare Snapshots`:** It still requires `STANJE LINIJA` inside extracted `section.content`; this may fail if the heading lives outside the section. Keep the non-empty extraction and missing-baseline guards, but remove the heading assumption if the section doesn't contain it. Its `first_snapshot` case is now unreachable after the missing-baseline throw.
- **Limited status coverage:** `Prepare Premuda Event` recognizes explicit interruptions; other relevant notices become `needs_review`, and `Snapshot Update Guard` doesn't permit them onward. The approval branch and email-key association have not been tested end-to-end.
- **Potential notification loss:** `Safe to Update Snapshot?` sends the validated batch to snapshot update and approval candidates in parallel; if email fails, a stored pending notice is not retried by the `missingEvents`-only selector. For a supervised pilot, manual recovery and monitoring are required; unattended launch needs a minimal reliable retry plan.
- **WordPress remains disabled:** `Build WordPress Content` is correctly in Run Once for Each Item; `Update a page` uses `={{ $json.content }}` in the export. However, the builder replaces the entire target page with **one** notice; resolve simultaneous active notices or deliberately restrict scope before publishing publicly.

**Next practical action:** Make the two small safety changes (extraction guard and prevent premature DB insertion), then perform one supervised approval-to-WordPress test with the publishing node still disabled until the correct updated event is verified.

**MVP objective:** one accurate official interruption → stored once → reviewed by human → approved event correctly updates the intended page. No extra monitoring infrastructure until this is proven.

---

*This document is a visual reference derived from the latest export, not a guarantee of current live n8n configuration.*
