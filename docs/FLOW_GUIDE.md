# Premuda Line Monitor — visual workflow guide

> **Reference:** Latest supplied static export `Premuda - Line Status Monitor (5)(1).json`, 18 November 2026 — 40 nodes, `active:true`, 30-minute schedule, no pinned data or disabled nodes. The actual n8n published version is not independently verified. **Production social publishing is OFF by hard-coded `dry_run`.**

## 1. Current connections

```mermaid
flowchart TD
  M["Manual Trigger"] --> HTTP["Get TP line status: official TP Line"]
  S["Schedule Trigger: every 30 minutes"] --> HTTP
  HTTP --> HTML["HTML: section.content"]
  HTML --> PREV["Get Previous Snapshot"]
  PREV --> CMP["Compare Snapshots"]
  CMP --> CH{"Has Page Changed?"}
  CH -->|No| END["Stop"]
  CH -->|Yes| AI{"TypeSafe AI1 / Jev"}

  AI -->|NO_RELEVANT_CHANGE| SNAP["Update Snapshot"]
  AI -->|NEEDS_REVIEW| ERROR["Stop - Needs Review"]
  AI -->|NOTICE_REMOVED| WPB["Build WordPress Content"]
  AI -->|CANCELLATION_ADDED_OR_UPDATED| PREP["Prepare Premuda Event"]

  PREP --> DEDUP["Collect / Get Stored / Find Missing"]
  DEDUP --> INSERT["Insert only missing events and re-read"]
  INSERT --> VERIFY["Verify Complete Premuda Batch"]
  VERIFY --> ALL{"All Premuda Events Stored?"}
  ALL -->|No| ERR2["Stop - Incomplete Batch"]
  ALL -->|Yes| GUARD["Snapshot Update Guard"]
  GUARD --> SAFE{"Safe to Update Snapshot?"}
  SAFE -->|No| ERR3["Stop and Error1"]
  SAFE -->|Yes| WPB
  SAFE -->|Yes| CAND["Prepare Approval Candidates"]

  WPB --> WP["Update WordPress page 1569"]
  WP --> SNAP

  CAND --> GMAIL["Approve Premuda Notice: Gmail"]
  GMAIL --> DEC["Save Approval Decision"]
  DEC --> APP{"Approved for Social?"}
  APP -->|Yes| SOCIAL["Build Social Post: dry_run"]
  SOCIAL --> PUBLISH{"Social Publish Enabled?"}
  PUBLISH -->|False| STOP["Stop — no post"]
  PUBLISH -->|True| FB["Publish FB Post"]
  PUBLISH -->|True| IGC["Create IG Container"]
  IGC --> WAIT["Wait (unit must be checked)"]
  WAIT --> CHECK["Check IG Container"]
  CHECK --> READY{"IG Container Ready? FINISHED"}
  READY -->|Yes| IGP["Publish IG Post"]
```

**Intent:** WordPress mirrors current relevant notices independently of social approval. Gmail approval controls **social** only. Removed notices go to WP, **not** social. A mock HTTP node exists but is disconnected from the live path.

## 2. Social publishing smoke-test boundary — passed on TEST accounts

```mermaid
flowchart TD
  MAN["Manual Trigger — separate TEST workflow"] --> FIX["Edit Fields: clearly synthetic approved event"]
  FIX --> BUILD["Build Social Post: TEST label, publishMode=live"]
  BUILD --> IF{"Social Publish Enabled?"}
  IF -->|True| FB["Facebook TEST Page 1417921358073660"]
  IF -->|True| IG["Instagram TEST 17841459939870477"]
  IG --> IGR["Create container → Wait 20 seconds → Check FINISHED → Publish"]
```

**Do not copy** schedule, `premuda_line_state`, `premuda_line_announcements`, Gmail approval or WP writer into the smoke-test workflow. **18 Nov TEST smoke test PASSED:** user-supplied screenshots show a public Facebook TEST notice post with text and a Premuda photo on the Instagram TEST profile. The actual TEST n8n export has not been shared, so this diagram represents the intended smoke-test structure, not an audited TEST export. **Next:** use isolated test Data Tables and fake HTML for the full source→approval→publishing E2E test. Do not re-run posts unnecessarily.

## 3. Guardrails

- The production `Build Social Post` sets `publishMode:'dry_run'`; changing its value or running an individual Meta POST node bypasses intended safeguards.
- Both Meta publisher nodes must connect to the **True** output of `Social Publish Enabled?`. **False must be unconnected**.
- Existing per-event dedupe prevents repeated approvals under normal polling; it does **not** guarantee exactly-once cross-platform publication after a network failure/retry.
- The IG wait unit is not explicit in the export (`amount:20`); explicitly choose **Seconds** in TEST.
- No automatic retries, posted IDs, source recheck after approval, or post-publication reconciliation are implemented yet.
- For verified test accounts, tokens and next actions, see [Social publishing](../context/social-publishing.md); for exact upstream nodes, see [Workflow reference](../context/workflow.md).
