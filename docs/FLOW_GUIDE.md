# Premuda Line Monitor — visual workflow guide

> **Latest static export:** `Premuda - Line Status Monitor (5).json`, reviewed 17 Nov 2026. 31 nodes including sticky note; no pinned data or disabled nodes; top-level `active:false`. User reports several mock-based routing tests passed. **This export is not yet suitable for live scheduled operation.**

## 1. Connections as actually exported

```mermaid
flowchart TD
  M["Manual Trigger"] --> MOCK["Mock HTTP Request: premuda.hr fixture"]
  SCH["Schedule Trigger: disconnected"]
  REAL["HTTP Request1: TP Line, disconnected"]
  MOCK --> HTML["HTML: section.content"]
  HTML --> PREV["Get Previous Snapshot"]
  PREV --> COMP["Compare Snapshots"]
  COMP --> CHANGED{"Has Page Changed?"}
  CHANGED -->|False| END["Stop: unchanged"]
  CHANGED -->|True| AI{"TypeSafe AI1 / Jev"}

  AI -->|NO_RELEVANT_CHANGE| SNAP["Update Snapshot"]
  AI -->|NEEDS_REVIEW| REVIEW["Stop - Needs Review: error"]
  AI -->|NOTICE_REMOVED| BUILDER["Build WordPress Content"]
  AI -->|CANCELLATION_ADDED_OR_UPDATED| PREP["Prepare Premuda Event"]
  PREP --> COLLECT["Collect Premuda Events"]
  COLLECT --> STORED["Get Stored Premuda Events"]
  STORED --> MISSING["Find Missing Premuda Events"]
  MISSING --> HAS{"Has Missing Premuda Events?"}
  HAS -->|True| INSERT["Expand + Insert Missing Events"]
  HAS -->|False| VERIFY["Get Stored Events (Verify)"]
  INSERT --> VERIFY
  VERIFY --> CHECK["Verify Complete Premuda Batch"]
  CHECK --> ALL{"All Events Stored?"}
  ALL -->|False| STOP["Stop - Incomplete Batch"]
  ALL -->|True| GUARD["Snapshot Update Guard"]
  GUARD --> SAFE{"Safe to Update Snapshot?"}
  SAFE -->|False| SILENT["Silent stop: unconnected"]
  SAFE -->|True| BUILDER
  SAFE -->|True| SNAP
  SAFE -->|True| CAND["Prepare Approval Candidates"]
  CAND --> GMAIL["Gmail Send and Wait"]
  GMAIL --> DECISION["Save Approval Decision"]
  DECISION --> SOCIAL{"Approved for Social?"}
  SOCIAL -->|True| FUTURE["Not connected yet"]
  BUILDER --> WP["Update a page: 1569"]
  WP --> SNAP
```

**WARNING:** The direct `Safe to Update Snapshot?` → `Update Snapshot` edge should **not** exist. It can commit the new baseline before WordPress succeeds. The intended WP success-to-snapshot edge already exists.

## 2. Target architecture (minimal repair, not a redesign)

```mermaid
flowchart TD
  TRIG["Manual or Schedule Trigger"] --> HTTP["TP Line official HTTP Request1"]
  HTTP --> HTML["HTML → Get Previous Snapshot → Compare Snapshots"]
  HTML --> CH{"Has Page Changed?"}
  CH -->|No| END["End"]
  CH -->|Yes| AI{"TypeSafe AI1 / Jev"}

  AI -->|NO_RELEVANT_CHANGE| SNAP["Update Snapshot"]
  AI -->|NEEDS_REVIEW| REVIEW["Stop / visible review error"]
  AI -->|NOTICE_REMOVED| WPBUILD["Build WP Content"]
  AI -->|CANCELLATION_ADDED_OR_UPDATED| EVENTS["Prepare Premuda Event"]
  EVENTS --> STORE["Existing dedupe/insert/verify pipeline"]
  STORE --> GUARD{"Safe to Update Snapshot?"}
  GUARD -->|False| REVIEW
  GUARD -->|True| WPBUILD
  WPBUILD --> WP["Update WordPress page 1569"]
  WP -->|Success| SNAP
  WP -->|Error| REVIEW
  GUARD -->|True| CAND["Prepare Approval Candidates"]
  CAND --> GMAIL["Gmail approval (runs AFTER WP)"]
  GMAIL --> DECISION["Save Approval Decision"]
  DECISION --> APPROVED{"Approved for Social?"}
  APPROVED -->|True| FUTURE["Future FB / IG publishing after freshness check"]
```

The WP and Gmail branches stay **logically independent**. In `executionOrder:v1`, n8n runs branches in canvas top-to-bottom order; position WP branch above Gmail to update status before Gmail's Send-and-Wait. Removing the direct snapshot edge ensures **WP success must precede the snapshot update** for relevant changes.

## 3. Jev outputs and expected outcomes

| Jev route | WP draft content | History / approval |
|---|---|---|
| `CANCELLATION_ADDED_OR_UPDATED` | Replace with all currently displayed 9401 notices | Deduplicate/verify, request approval only for new event keys |
| `NOTICE_REMOVED` | Replace with remaining current 9401 notices, or neutral no-notice state | No social approval |
| `NO_RELEVANT_CHANGE` | No WP write | Update raw snapshot only; other routes irrelevant |
| `NEEDS_REVIEW` | No WP write | Visible error; snapshot unchanged |

No published resumption claim merely because a notice disappears. Repeated identical already-approved event keys generate `missingCount:0`, skipping new Gmail requests.

## 4. Source of truth and caveats

- `premuda_line_state`: last processed snapshot; not a record of actual sailings.
- `premuda_line_announcements`: historical notice events with eventKey, status and approval state; a removed notice must not delete historical cancellation records.
- `Build WordPress Content`: constructs **full replacement** from `Compare Snapshots.currentPageText`. It handles single-line relevant notices; invalid headings throw. It does not fetch live source a second time.
- `Approve Premuda Notice`: email still mentions publication to premuda.hr, but approval is now intended for **future social channels**; update its text.
- `Approved for Social?` has no downstream publishing connections.
- Existing guard prevents some invalid event structures but does not prove `Mock HTTP Request` is a legitimate official source; isolate test data and confirm WP page 1569 remains **Draft**.
- The workflow is not automatically recovering missing Gmail approval requests when event rows already exist and the snapshot has advanced.

## 5. Launch blockers and minimal validation

1. Remove direct `Safe to Update Snapshot?` True → `Update Snapshot`.
2. Ensure WP branch executes before Gmail and the guarded False branch errors visibly.
3. Connect Manual/Schedule to official `HTTP Request1`, and detach mock from live operation.
4. Remove extra empty `{}` entry from 30-minute Schedule Trigger interval.
5. Confirm WP page is Draft, eliminate stale test fixtures, revise approval email copy.
6. Test official-source baseline and WP failure retry once; verify snapshot remains unchanged on failed WP update. Then decide if supervised scheduling is appropriate.

See [current reference](../context/workflow.md), [fresh-session handoff](../context/next-session.md) and [MVP plan](../MVP_PLAN.md). Do not commit raw n8n exports with account metadata.
