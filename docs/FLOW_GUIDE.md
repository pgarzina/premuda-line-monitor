# Premuda Line Monitor — deployed flow (20 December 2026)

```mermaid
flowchart TD
    S["Schedule 30 min"] --> H["TP Line HTML / compare snapshot"]
    H --> C{"Page changed?"}
    C -->|No| END["Stop"]
    C -->|Yes| A["GPT-6.1 Terra extraction / Jev"]
    A -->|Unrelated| SNAP["Update snapshot"]
    A -->|Needs review or new possible interruption| MR["Telegram review (20 min)"]
    MR --> M{"Review approved?"}
    M -->|No or timeout| END
    M -->|Yes| D["Validate / dedupe / insert / verify / guard"]
    A -->|Notice removed| WP["Build WordPress content / update page"]
    A -->|New or updated confirmed interruption| D
    D --> WP
    WP --> SNAP
    D --> P["Prepare Approval Candidates"]
    P --> AL{"Already approved in review?"}
    AL -->|Yes| Q["Save Approval Decision"]
    AL -->|No| T["Telegram social approval (60 min)"]
    T --> Q
    Q --> OK{"Approved for Social?"}
    OK -->|No| END
    OK -->|Yes| R["Build Social Post / render image / WP media upload"]
    R --> G["PROD Publishing Guard"]
    G --> F["FB unpublished photo / photo Story"]
    G --> I["IG Story container / wait / check FINISHED / publish"]
```

Active and published per final inspected export. Manual Trigger and TEST publishing branches disconnected. No social output on removal or unrelated route. Manual approval is not a bypass of deterministic validation. Dec 20 first genuine warning passed with both Stories after FB credential recovery. For evidence and limitations see [handoff](../context/next-session.md).

---

## Historical diagrams (superseded)

# Premuda Line Monitor — visual workflow guide

> **Current observed design (26 November 2026).** The user reported a successful main-flow WordPress + TEST FB Story + TEST IG Story E2E run. This is based on earlier supplied JSON plus the user's later edits/report; **there is no post-success full export**. The historic 18 Nov diagrams are retained below as historical only.

## Current main workflow — Stories-only TEST (observed)

```mermaid
flowchart TD
  SRC["TP Line source -> HTML snapshot -> OpenAI extract -> Jev classify"] --> ROUTE{"9401 change?"}
  ROUTE -->|"No relevant change"| NONE["No approval or Story"]
  ROUTE -->|"NOTICE_REMOVED"| WP["Refresh WordPress status; no Story"]
  ROUTE -->|"NEEDS_REVIEW"| STOP["Stop for review"]
  ROUTE -->|"New/updated interruption"| DEDUPE["Validate / deduplicate / verify new event"]
  DEDUPE --> WP2["Refresh WordPress status / snapshot"]
  DEDUPE --> CAND["Prepare Approval Candidates"]
  CAND --> MAIL["Gmail Send and Wait approval — until Telegram implemented"]
  MAIL --> SAVED["Save Approval Decision"]
  SAVED --> APP{"Approved for Social?"}
  APP -->|"No"| DONE["No social publication"]
  APP -->|"Yes"| BUILD["Build Social Post: storyText = original announcementText"]
  BUILD --> GET["Get Story Template: blank Premuda image"]
  GET --> RENDER["Render Story Image: one white text panel"]
  RENDER --> MEDIA["Upload Story Media -> public source_url"]
  MEDIA --> FBPHOTO["FB TEST: unpublished Page photo"]
  FBPHOTO --> FBSTORY["FB TEST: photo_stories publish"]
  MEDIA --> IGCONT["IG TEST: media_type=STORIES"]
  IGCONT --> WAIT["Wait/Check FINISHED"]
  WAIT --> IGSTORY["IG TEST: media_publish"]
```

Only **approved new/updated interruptions** should flow to social publishing. `NOTICE_REMOVED` means notice removal, **not** confirmed resumed service. Earlier gate `Social Publish Enabled?` and `publishMode` were removed. Verify actual live TEST connections and permissions before manual testing; old disconnected feed nodes may still be on canvas. No blind retry after partial success. Do not replace the Gmail approval before Telegram has been tested and a rollback is available.

**Next session:** Telegram approve/reject → thorough regression matrix and visual overflow checks → delete old feed/test nodes → deliberate change to real FB/IG credentials and IDs. [Current handoff](../context/next-session.md) · [Testing](../context/testing.md).

---

## Historical diagrams (18 November static export; superseded)


> **Historical reference:** Latest supplied static export `Premuda - Line Status Monitor (5)(1).json`, 18 November 2026 — 40 nodes, `active:true`, 30-minute schedule, no pinned data or disabled nodes. The actual n8n published version is not independently verified. **Production social publishing is OFF by hard-coded `dry_run`.**

## 1. 18 November connections (historical)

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

## 2. Historical feed-post smoke-test boundary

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

## 3. Historical guardrails (superseded by 26 Nov handoff)

- The production `Build Social Post` sets `publishMode:'dry_run'`; changing its value or running an individual Meta POST node bypasses intended safeguards.
- Both Meta publisher nodes must connect to the **True** output of `Social Publish Enabled?`. **False must be unconnected**.
- Existing per-event dedupe prevents repeated approvals under normal polling; it does **not** guarantee exactly-once cross-platform publication after a network failure/retry.
- The IG wait unit is not explicit in the export (`amount:20`); explicitly choose **Seconds** in TEST.
- No automatic retries, posted IDs, source recheck after approval, or post-publication reconciliation are implemented yet.
- For verified test accounts, tokens and next actions, see [Social publishing](../context/social-publishing.md); for exact upstream nodes, see [Workflow reference](../context/workflow.md).
