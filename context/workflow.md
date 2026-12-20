# Current n8n workflow — 20 December 2026

**Authoritative static export:** `Premuda - Line Status Monitor (1)(5).json`, 54 nodes. Active, schedule every 30 minutes (Europe/Zagreb), no pins, manual trigger disconnected. Raw export intentionally not committed. First production warning and both Stories owner-confirmed after credential recovery; see [handoff](next-session.md).

```text
Schedule Trigger -> Get TP line status -> HTML -> Get Previous Snapshot
 -> Compare Snapshots -> Has Page Changed? [true] -> AI Extract Notices (gpt-6.1-terra)
 -> TypeSafe AI1 (jev-latest)
   NEEDS_REVIEW -> Review Premuda Notice - Telegram (20 min)
     -> Review Approved? true -> Prepare Premuda Event (same path below)
     -> reject/timeout: stop, do not update snapshot
   CANCELLATION_ADDED_OR_UPDATED -> Prepare Premuda Event -> Collect Premuda Events
     -> Get Stored Premuda Events -> Find Missing Premuda Events -> Has Missing Premuda Events?
       true -> Expand Missing Premuda Events -> Insert Missing Premuda Events
       false -> directly verify
     -> Get Stored Premuda Events (Verify) -> Verify Complete Premuda Batch
     -> All Premuda Events Stored? -> Snapshot Update Guard -> Safe to Update Snapshot?
        true -> Build WordPress Content -> Update a page -> Update Snapshot
        true -> Prepare Approval Candidates -> Already Approved in Review?
             true -> Save Approval Decision
             false -> Approve Premuda Notice - Telegram (60 min) -> Save Approval Decision
             -> Approved for Social? [true]
             -> Build Social Post -> Get Story Template -> Render Story Image -> Upload Story Media
             -> PROD - Publishing Guard
                -> PROD Upload FB Story Photo -> PROD Publish FB Story
                -> PROD - Create IG Story Container -> PROD - Wait for IG Container
                   -> PROD - Check IG Story Container -> PROD - IG Container Ready?
                   -> [true] PROD - Publish IG Story
   NOTICE_REMOVED -> Build WordPress Content -> Update a page -> Update Snapshot
   NO_RELEVANT_CHANGE -> Update Snapshot
```

Data tables: `premuda_line_state` (lineKey TPLine-9401, pageText, pageHash, lastCheckedAt), `premuda_line_announcements` (eventKey, operator, line, status, announcementText, sourceUrl, approvalStatus, detectedAt). WP page 1569. Event key TPLine-9401-DD.MM.YYYY-hash. Approval outcomes approved/rejected/needs_review.

- AI Extract Notices has `possible_interruption` in BOTH previous/current status enums. New or updated warning -> NEEDS_REVIEW; unchanged -> no material change; removed -> NOTICE_REMOVED unless another material notice takes precedence. Jev's illustrative status list still omitted possible_interruption in last export; explicit routing rules include it.
- Prepare Premuda Event compares validated notice signatures, includes possible_interruption in valid statuses and event filtering, preserves actual status, checks `$input.first().json.data?.approved === true` for warning and sets `manualReviewApproved`. This execution-only flag survives the in-memory batch through Prepare Approval Candidates; not stored as a new data-table column.
- Safe events, approval candidates and social builder accept interrupted/possible_interruption. `Already Approved in Review?` checks `$json.manualReviewApproved === true`. Save Approval Decision approves if the candidate's flag or direct response is true; false -> rejected; missing -> needs_review. No second approval for the warning. Old Stop - Needs Review node disconnected; real invalid data still fails closed.
- Multiple missing candidates throw after persistence; manual handling needed. PROD guard catches known simulation markers; TEST branches disconnected internally intact. IG false output unconnected. No automatic retry or per-platform idempotency. Source/WP may update before social publication; use failed execution recovery, not snapshot resets. See [handoff](next-session.md).

---

## Historical workflow notes (superseded by above)

# Current n8n workflow — operational notes updated 26 November 2026

**Latest user-confirmed behavior (26 Nov 2026):** supervised existing **main** workflow updated WordPress and published TEST Facebook + TEST Instagram **Stories** for the simulated 9401 notice. This supersedes the previous feed-post output. It is not confirmation of production rollout, schedule reliability, or retry/idempotency.

### Main-flow Stories path reported after 26 Nov edits

```text
Existing monitoring / AI extraction / Jev routing / event dedupe / WordPress status update
    + Gmail Send and Wait approval (still in use)
    -> Approved for Social? [approved only]
    -> Build Social Post [storyText = full source announcement]
    -> Get Story Template [blank 9:16 Premuda photo background from WP Media]
    -> Render Story Image [n8n Edit Image; text on single white panel]
    -> Upload Story Media [WP Media API; public source_url]
       +-> FB TEST /photos (published=false) -> /photo_stories
       +-> IG TEST /media (media_type=STORIES) -> Wait/Check FINISHED -> /media_publish
```

**Observed changes:** user removed `Social Publish Enabled?` and `publishMode`, kept TEST IDs and credentials for connected Story branches, and reported both Stories and WP update. The last inspected JSON was **before the final success and may differ**. At that time, `HTML` was pinned to a simulated 27 Nov notice, `Schedule Trigger` disabled, and old disconnected production feed nodes remained. Re-export/inspect current n8n before deleting or enabling any nodes. **Gmail has NOT been replaced with Telegram.**

**Next session order:** Telegram approval (retain Gmail rollback) → thorough TEST regression and partial-failure recovery → remove unused old feed/test nodes, rename and simplify active nodes → deliberate production credentials/IDs switch, unpin and synchronize live source/snapshot/WP. Never infer restoration from removed notices; never blindly replay a successful Story.

### Historical workflow notes (22 November and earlier)

**Historical source-of-truth caveat:** The repository contains documentation of the older 18 Nov static export. User subsequently ran a newer **current n8n workflow** and confirmed both synthetic and real-TP-Line **full end-to-end** successes; **no post-test JSON export has been supplied/committed**, so current live node settings/production activation cannot be independently audited here. The technical reference below is historical where its code/nodes differ.

### Observed newer workflow behavior
```text
Manual Execute workflow / Schedule Trigger (when enabled)
 -> Get TP line status -> HTML (pageText; unpin for live)
 -> Get Previous Snapshot -> Compare Snapshots -> Has Page Changed?
 -> AI Extract Notices (previousNotices, currentNotices)
 -> TypeSafe AI1 (Jev route)
    NO_RELEVANT_CHANGE -> Update Snapshot
    NOTICE_REMOVED -> Build WordPress Content -> Update a page -> Update Snapshot (no social)
    NEEDS_REVIEW -> stop/manual review
    CANCELLATION_ADDED_OR_UPDATED
      -> Prepare Premuda Event -> Collect -> Find Missing -> Insert missing -> Verify
      -> Safe to Update Snapshot? -> Build WordPress Content -> Update a page -> Update Snapshot
      -> Prepare Approval Candidates (new events only) -> Gmail approval
      -> Save Approval Decision -> Approved for Social? -> Build Social Post -> Social Publish Enabled?
         true -> Publish FB Post1 (TEST FB Page)
         true -> Create IG Container1 (TEST IG) -> Wait1 -> Check IG Container1 -> IG Container Ready?1 -> Publish IG Post1
```
**Do not confuse** manually executing `Publish FB Post1` with the entire workflow: it runs its upstream dependency route, not parallel WordPress/Instagram. The actual **Execute workflow** on canvas ran both and the user saw all three outputs updated.
**WP builder uses `AI Extract Notices` structured `output.currentNotices` and `Compare Snapshots` source.** The older version below described direct line parsing and is not current source code.
**No Stories branch exists yet.** Keep publishing additions behind Gmail and TEST-only endpoints.

---

## Prior workflow export notes — 18 November 2026 (historical)

**Source:** user-uploaded `Premuda - Line Status Monitor (5)(1).json` (latest supplied static export); **40 nodes**, `active:true`, one **30-minute** Schedule interval, `timezone: Europe/Zagreb`, **no pinData**, no disabled nodes. This describes the *export*, not an independently queried live/published n8n revision. **No raw export committed.**

> **TEST publishing outcome (18 Nov):** A separate TEST flow succeeded in creating a Facebook TEST Page post and Instagram TEST photo post (user screenshots). **No updated export of the TEST flow** is available; this source reference still describes the main production workflow, with social publishing guarded by `dry_run`. Do not infer that the upstream Gmail/dedupe branches were included in the successful TEST run.

**Product behavior:** WordPress status page reflects additions, changes and removals of relevant source notices. **Social only** for new/updated confirmed TP Line 9401 cancellation/interruption events with Gmail approval. Preserve Jev route name **`NOTICE_REMOVED`**; never announce restoration just because a notice disappeared.

## 1. Main source and classifier

- `When clicking ‘Execute workflow’` and `Schedule Trigger` -> `Get TP line status` (official `https://www.tp-line.hr/hr/stanjelinija`).
- `Mock HTTP Request` points to a fixture but is **disconnected**; don't accidentally reconnect it to live WP/data branches.
- `HTML` extracts `section.content` into `pageText`.
- `Get Previous Snapshot` reads `premuda_line_state` for `TPLine-9401`.
- `Compare Snapshots` requires a nonempty existing baseline and source content, normalizes whitespace and computes a page fingerprint. A missing baseline **throws**; the `first_snapshot` branch is currently unreachable.
- `Has Page Changed?` returns False -> stop; True -> `TypeSafe AI1`.
- Exact Jev output order:
  1. `CANCELLATION_ADDED_OR_UPDATED` -> `Prepare Premuda Event`
  2. `NOTICE_REMOVED` -> `Build WordPress Content`
  3. `NO_RELEVANT_CHANGE` -> `Update Snapshot`
  4. `NEEDS_REVIEW` -> `Stop - Needs Review` error

## 2. Event storage + Gmail approval

```text
Prepare Premuda Event
  -> Collect Premuda Events
  -> Get Stored Premuda Events (premuda_line_announcements)
  -> Find Missing Premuda Events
  -> Has Missing Premuda Events?
       true  -> Expand Missing Premuda Events -> Insert Missing Premuda Events
       false -> direct verification read
  -> Get Stored Premuda Events (Verify)
  -> Verify Complete Premuda Batch
  -> All Premuda Events Stored?
       false -> Stop - Incomplete Batch
       true  -> Snapshot Update Guard -> Safe to Update Snapshot?
                   false -> Stop and Error1
                   true  -> Build WordPress Content
                         -> Prepare Approval Candidates
```

- `Prepare Premuda Event` splits newline-delimited relevant notices, accepts interruption phrases `plovidba u prekidu|ne plovi|otkazan` and hashes each normalized notice for a stable `eventKey` (date + hash). This is *notice version* deduplication, not a full incident-lifecycle identifier.
- `Find Missing Premuda Events` excludes previously saved event keys; verification checks expected count, missing and duplicate keys.
- `Safe to Update Snapshot?` True connects separately to both WP-building and Gmail-candidate paths; **no direct True -> Update Snapshot shortcut**.
- `Prepare Approval Candidates` uses only newly missing/persisted events; `Approve Premuda Notice` uses Gmail Send and Wait; `Save Approval Decision` updates a pending matching `eventKey` to approved/rejected/needs_review; `Approved for Social?` gates the next step.
- Important limitation: if the Gmail approval step fails after insertion/snapshot checkpoint, previously stored `pending` events may not be automatically re-emailed. Supervised/manual recovery remains required.

## 3. WordPress sync

- `Build WordPress Content` reads `Compare Snapshots.currentPageText` from the same execution; validates expected headings; filters current lines matching 9401 or Premuda; HTML-escapes and constructs a **full replacement** of WP page content (header, list or neutral “no notice”, timestamp, official source and disclaimer).
- `Update a page` writes the content to WordPress **page ID `1569`**; successful output connects to `Update Snapshot`.
- `NOTICE_REMOVED` also flows through WP builder and the same WP-success-to-snapshot path (without Gmail/social).
- `NO_RELEVANT_CHANGE` updates snapshot directly, without WP.
- The export does **not** prove whether page 1569 is Draft/Published; verify separately in WordPress. A neutral “no current TP Line notice” statement is **not** confirmed normal operation.

## 4. Connected social branch — gated off in production

```text
Approved for Social? (true)
  -> Build Social Post
       eventKey, caption (Croatian), imageUrl, publishMode:'dry_run'
  -> Social Publish Enabled?
       False -> stop
       True  -> Publish FB Post
             -> Create IG Container -> Wait -> Check IG Container
                -> IG Container Ready? (FINISHED) -> Publish IG Post
```

The two entries under True are **parallel branches**, NOT a Facebook→Instagram sequence.

**Production endpoints in this main export:**
- FB: `POST https://graph.facebook.com/v27.0/940640762465985/feed` with `message`, `link`, `Meta - Premuda Facebook` credential.
- IG: `POST https://graph.facebook.com/v27.0/17841480228342502/media` with `image_url` and `caption`; `GET /{container-id}?fields=status_code`; if `FINISHED`, `POST /17841480228342502/media_publish`. All use the production IG Bearer credential.
- `Build Social Post` uses the temporary public JPEG `https://premuda.hr/wp-content/uploads/2026/11/20260817_195129.jpg`; caption includes the original announcement, status link, TP Line source, hashtags.
- **Critical invariant:** `Build Social Post` has `publishMode: 'dry_run'`, so normal main workflow runs cannot enter either Meta publishing branch. **Manual “Execute step” on a POST node bypasses this gate — do not do that.**
- **Wait issue:** the latest export contains `{amount:20}` **without an explicit unit**; configure `Wait Unit = Seconds` in the separate TEST workflow before publishing.
- `IG Container Ready?` false output currently ends silently; no retries/status table. Do not interpret missing response as successful publishing.
- Existing event dedupe is **not** per-platform publish idempotency. No FB/IG published IDs are persisted.

## 5. Known risks, validation and next work

- Real-time source freshness after a delayed approval is **not** rechecked by the social branch; approver must check the TP Line original first.
- Multi-line notices and unexpected page format may fail or be misread; preserve manual review and don't infer service restoration.
- n8n status exported as `active:true` and one 30-minute interval; still verify published revisions/execution log in UI as needed.
- Production social remains intentionally dry-run. **Do not toggle to live** before isolated TEST account smoke test, final image, Facebook token check, and partial-publish recovery decision.
- Continue at [social-publishing.md](social-publishing.md) and [next-session.md](next-session.md). See [testing.md](testing.md) for test evidence and [../docs/FLOW_GUIDE.md](../docs/FLOW_GUIDE.md) for diagram.
