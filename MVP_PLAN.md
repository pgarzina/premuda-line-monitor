# Premuda Line Monitor — MVP Delivery Plan

**Current checkpoint — 20 December 2026: deployed MVP, supervised production E2E with recovery passed.** See [latest handoff](context/next-session.md). Sections below are historical, not instructions to repeat development.

- [x] TP Line monitoring, AI extraction/Jev classification, event persistence and WordPress mirror.
- [x] TEST FB/IG Stories E2E; Gmail replaced by Telegram approve/reject/timeout.
- [x] Separate TEST/PROD branches, cleanup, simulation-marker guard, test row cleanup.
- [x] GPT-6.1 Terra replacement; live notice removal and unchanged run verified by owner.
- [x] Production schedule connected/enabled and workflow published (final export active:true); scheduled executions observed.
- [x] Explicit possible_interruption warning status; NEEDS_REVIEW early Telegram approval, no duplicate prompt, existing validation retained.
- [x] First genuine warning manually approved, WP and snapshot updated, both FB/IG production Stories owner-confirmed after FB token repair and failed-execution retry.
- [x] Dedicated production Meta system user and Facebook Page token; existing TEST assets retained.
- [ ] Observe routine unattended use and address only real failures (no blanket reliability certification or fake production tests).

Known limitations and recovery in [handoff](context/next-session.md). Jadrolinija, HAK, Viber and further reliability work deferred.

---

# Premuda Line Monitor — MVP Delivery Plan

**Checkpoint: 26 November 2026.** User confirmed a supervised main-workflow run published **Facebook TEST Story + Instagram TEST Story and updated WordPress**. Publishing is now **Stories-only** using a dynamic full-notice image on a reusable Premuda aerial-photo template. **Gmail remains the approval mechanism; Telegram is next.** This is **not** unattended production or full regression sign-off. No post-success exported JSON has been reviewed. [Latest handoff](context/next-session.md).

## Next session — release sequence (supersedes the older feed-post plan)

1. **Telegram approval:** configure safe mobile approval in existing main n8n workflow, preserve Gmail as fallback, verify authorized Approve/Reject, timeout, wrong-chat/no-response cases and decision persistence.
2. **Thorough TEST regressions:** unchanged/dedupe, unrelated-route, new and updated interruption, rejected/timeout, `NOTICE_REMOVED` WP-only, new interruption after removal, proper rendering of long/multiline source announcement, and partial FB-vs-IG Story failure/recovery without duplicate posts.
3. **Cleanup and inspect:** review latest actual workflow export, simplify/delete stale disconnected feed/social/test nodes and misleading labels, verify rendered WordPress media `source_url`, correct Story dimensions and text legibility, token use, wait units, and absence of mock pins before production.
4. **Deliberate production cutover:** keep production Meta IDs disconnected until supervised signoff, verify current operator source, page 1569 and snapshot after simulations, schedule and scopes; then change to real Premuda FB/IG credentials/IDs and perform controlled validation. Do not silently activate unattended publishing.

**Verified so far:** one Stories-only TEST E2E with WP update, earlier feed-post TEST E2E and live TP Line source smoke tests. Still unknown: Story retry/idempotency, full removal regression, long text, Telegram approval, unattended schedule and production social readiness.

## Previous next-session plan — 22 November 2026 (historical)

**Historical checkpoint: 22 November 2026. Full supervised E2E PASS** for synthetic notice (WP + Gmail + TEST FB/IG), followed by a **user-confirmed successful live TP Line source E2E** after unpinning HTML. This supersedes the 19 Nov smoke-test-only checkpoint. **Production/unattended social is not certified or enabled by this documentation**; current exported n8n settings have not been reviewed following the test. [Next-session handoff](context/next-session.md).

## Previous three-regression plan — 22 November 2026

- [x] Full manual synthetic notice: extraction, routing, missing-event persistence, WordPress page 1569 update, Gmail approval, TEST FB post, TEST IG post.
- [x] Full manual live operator notice: HTML unpinned; user reported expected end-to-end results.
- [ ] **1 — Unchanged live input:** no duplicate row/approval/FB/IG; no unnecessary WP update.
- [ ] **2 — `NOTICE_REMOVED`:** WP reflects latest operator notices, no Gmail/social, no implied service restoration. Only mock after snapshot/WP backup, controlled schedule and obvious test labeling.
- [ ] **3 — New interruption after removal:** fresh event and approval, WP + TEST FB/IG exactly once; verify all outputs.
- [ ] Pre-go-live audit: actual live n8n revision/schedule, source unpinned, WP page visibility and restored content, TEST vs production accounts, credentials/tokens/rotation, `dry_run` or safety gate, pending approvals, per-channel partial publish recovery.
- [ ] Optional **Story publishing** feasibility validated (both platforms have separate Story APIs), design/test later using same approval and vertical image; not a required launch blocker.
- [ ] Future: branded creative, Viber, Jadrolinija. No unnecessary infrastructure.

---

## Earlier 19 Nov plan — historical

**Checkpoint: 19 November 2026.** **Both social TEST publishing smoke tests passed** (screenshots of FB TEST Page post and IG TEST photo on 18 November). The basic FB and IG publish operations are now verified on separate TEST accounts, not on the real Premuda accounts. The **full source→dedupe→Gmail approval→social** process is still untested as one end-to-end execution. Production `Build Social Post` stays `publishMode:'dry_run'`. The latest main-monitor export is the 18 November 40-node `Premuda - Line Status Monitor (5)(1).json`; no updated main n8n export has been inspected since.

## Active launch plan — supersedes older checkpoints

- [x] Separate FB TEST Page `1417921358073660` and IG TEST `17841459939870477` connected in the correct portfolio.
- [x] Instagram TEST read access using Employee System User `Premuda n8n TEST`; Unified Login issue worked around without redoing production setup.
- [x] **Public TEST feed publishing on both platforms** with mock notice/photo; Facebook rendered test caption and status URL, Instagram profile grid displayed a post. No actual post IDs, API response JSON or IG caption screenshot were provided.
- [ ] Export/review the **working TEST publisher workflow** to preserve verified current node values and credentials without re-running POSTs.
- [ ] Clone **full monitor** into a manual-only TEST workflow, using mocked TP Line HTML, isolated TEST snapshot + announcement tables, TEST Meta IDs/credentials, Gmail approval and no production WordPress writes/schedule.
- [ ] In full TEST: new cancellation/approve; unchanged/duplicate; changed/approve; rejected; `NOTICE_REMOVED`; unrelated route. Avoid blind retries after actual TEST posts.
- [ ] Before real social launch: minimal per-platform post result/failure reconciliation (event-key dedupe alone is not publishing idempotency), approval freshness handling, TEST/production asset audit, FB Page token lifecycle, final one-image template, WordPress status verification.
- [ ] Confirm previously exposed Page tokens have been revoked/rotated; keep all secrets out of repo.

**Workflow boundaries:** `NOTICE_REMOVED` → WordPress mirror only, **no social post**; only new/updated interruption with Gmail approval may publish. No inference of resumed sailing. Continue from [next-session.md](context/next-session.md) and [social-publishing.md](context/social-publishing.md). Keep steps grouped and avoid overengineering.

---

## Earlier checkpoints (historical; superseded by 19 Nov status)

**Last reviewed:** 18 November 2026
**Active phase:** TP Line monitoring/WordPress sync + **isolated FB/IG TEST publishing validation**, not public social launch.
**Canonical fast handoff:** [context/next-session.md](context/next-session.md) · [social publishing details](context/social-publishing.md).

## Current delivery checkpoint — 18 November 2026

**Latest static export:** `Premuda - Line Status Monitor (5)(1).json` has **40 nodes**, 30-minute schedule, `active:true`, zero pins/disabled nodes, official TP Line source attached to manual/schedule triggers. The WordPress writer targets page **1569**; WP Draft/Published state is not independently known. Facebook and Instagram API publisher nodes are wired behind `Build Social Post.publishMode:'dry_run'` and `Social Publish Enabled?`. The IF's True output feeds both FB and IG; False is unconnected. **No social publication is verified**.

**Functional rules:** `CANCELLATION_ADDED_OR_UPDATED` -> event-key deduplication, WP sync, Gmail approval for potential social post; `NOTICE_REMOVED` -> WP sync only, no resumption claim; `NO_RELEVANT_CHANGE` -> snapshot update only; `NEEDS_REVIEW` -> error/review. Existing event dedupe should be reused. User prefers no extra architecture and grouped implementation steps.

### Completed / verified toward social MVP

- [x] Production IG read access and create-container / status `FINISHED` preparation tested; `media_publish` **not executed** for real Premuda.
- [x] Facebook TEST Page **Premuda Monitor TEST** (`1417921358073660`) appears in `/me/accounts` with Page content-management tasks.
- [x] Instagram TEST `@premuda.monitor.test` (`17841459939870477`) linked to TEST Facebook Page in correct Island Premuda portfolio.
- [x] Explicit Employee System User `Premuda n8n TEST` with TEST Instagram Content access + app access created.
- [x] System User token in n8n `Meta - Premuda Instagram TEST` returned correct TEST user from direct `?fields=id,username` API request.
- [x] Main workflow social nodes wired, credentials attached, and dry-run gate corrected in latest export.
- [x] 30-minute schedule interval contains only one configured rule in latest export; older disconnected schedule / stray `{}` warnings are superseded.

### Short remaining steps — do in batches

- [ ] **Confirm TEST Facebook Bearer token** is valid for Page `1417921358073660` and update/revoke credentials previously exposed in a troubleshooting chat.
- [ ] **Create an isolated `Premuda Social Publisher TEST` n8n workflow**, manual trigger + clearly fake approved event + copied social builder/IF/FB/IG nodes; **no production schedule, WordPress or Data Tables**. Replace every Page/IG ID and Bearer credential with TEST versions; mark captions clearly `TEST — NIJE STVARNA OBAVIJEST`.
- [ ] In cloned TEST workflow, set `publishMode:'live'`, and Wait interval **20 Seconds explicitly** (main export `Wait` had `amount:20` without unit). **Review exported TEST JSON before first POST.**
- [ ] Execute only once; confirm Facebook post ID, Instagram published media ID and actual TEST feed text. TEST feed posts are publicly viewable; never post a fake cancellation to the real accounts.
- [ ] Clone full monitor **separately** with isolated TEST data tables and fixtures for detection → deduplication → approval → publication test; no production WP writes.
- [ ] Before unattended production social publication: final static branded image, verify approval/source freshness, handle partial FB/IG success and manually retried requests without duplicate public posts; decide minimal per-platform result tracking.
- [ ] Verify live n8n published version, WordPress page publication state, errors and stranded pending approvals in operational UI.

**Important distinction:** upstream eventKey deduplication is already implemented and tested, but it is **not the same as exactly-once FB/IG publishing**. Do not create a second event table solely to re-deduplicate notices; track the limited publishing-retry risk separately.

**Stop/rollback:** keep main workflow `dry_run`; never execute individual live Meta POST nodes in production because that bypasses the gate. Do not commit raw n8n exports or tokens.

---

## Archived plan checkpoints (17 November 2026 and earlier)

**Owner:** Društvo Premujana / premuda.hr  
**Last reviewed:** 17 November 2026  
**Status:** Mock-tested, WordPress **draft-only** pilot; exported live schedule disconnected; **not publicly launched**  
**Canonical plan:** This file. Use [BACKLOG.md](BACKLOG.md) for additional ideas and [context/next-session.md](context/next-session.md) for the exact next hands-on action. See [TIME_LOG.md](TIME_LOG.md) for retrospective estimated effort and ongoing session tracking.

## Current delivery checkpoint — latest export v5 (17 November 2026)

**Authoritative source:** `Premuda - Line Status Monitor (5).json` uploaded in current review. **31 nodes** (30 operational + 1 sticky); no pins, no disabled nodes, `active:false`. User reports controlled mock-based success across unchanged, unrelated routes, cancellation added/updated/replayed, removed, and duplicate event suppression.

**Product decision:** Jev splits into `CANCELLATION_ADDED_OR_UPDATED`, `NOTICE_REMOVED`, `NO_RELEVANT_CHANGE`, and `NEEDS_REVIEW`. WP content is a **full replacement from current 9401 notices** on added/updated/removed relevant notices; no WP writes for unrelated lines; social notifications only for new/updated cancellations after approval, never for inferred resumption. **Retain name `NOTICE_REMOVED`.**

**Immediate safety blockers before scheduled activation:**
- [ ] `Schedule Trigger` and real official TP Line `HTTP Request1` are **disconnected** in export; manual runs go through `Mock HTTP Request` pointing to a Premuda test fixture. Restore live official-source connections and isolate mock testing.
- [ ] Remove direct `Safe to Update Snapshot?` True → `Update Snapshot`. WordPress success must precede snapshot update for a relevant notice; keep `Build WordPress Content` → `Update a page` → `Update Snapshot`.
- [ ] With `executionOrder:v1`, place WordPress branch above `Prepare Approval Candidates`/Gmail Send-and-Wait branch on canvas so WP sync happens promptly without awaiting Gmail decision.
- [ ] Route `Safe to Update Snapshot?` False to visible error, not a silent stop.
- [ ] Remove empty `{}` interval from 30-minute Schedule Trigger configuration.
- [ ] Confirm WP page 1569 remains Draft, inspect test/pending rows, and change outdated Gmail email wording from WP approval to social approval.
- [ ] Perform a supervised official-source run and one failed WP write/retry test; verify snapshot does not advance on WP failure.

**After WP pilot:** Social `Approved for Social?` True has no connected publication node yet. The existing `Prepare Approval Candidates` reads new `missingEvents` only, so a previously stored pending event after Gmail failure is not automatically retried; fix before unattended FB/IG publishing. A full source freshness recheck before social publication is also pending.

**Details:** [current workflow](context/workflow.md), [visual flow](docs/FLOW_GUIDE.md), [next-session handoff](context/next-session.md). The older delivery milestone details below are **historical and may conflict with this checkpoint**; do not rely on their earlier node wiring or status.

---

## Superseded delivery checkpoint — earlier 17 November export (v2)

> **Read this section first.** The long milestones, old test-node descriptions and “next action” sections below preserve November 3–16 development history. Where they conflict, **this checkpoint and the [fresh-session handoff](context/next-session.md) supersede them**. Do not recreate prototype nodes or redo isolated tests already verified.

**Product goal:** Official TP Line 9401 interruption → stored once → one human Gmail approval → a source-linked update on the WordPress status page. User explicitly requests **no overengineering**, no one-toggle-at-a-time steps, no new queue/error-workflow infrastructure during the supervised pilot.

### Latest export vs live observations

- **Latest source:** user-uploaded `Premuda - Line Status Monitor(2).json`, reviewed 17 Nov. 30 nodes (1 sticky), no pinned data, no node-level `disabled` flags. Both Manual and Schedule Trigger connect to `HTTP Request`; `HTML` extracts `section.content`; Jev uses 3-way relevance routing. Persistence, verification, Gmail approval and WordPress update are fully wired.
- **Scheduled pilot confirmed by user:** one execution initiated by Schedule Trigger ended correctly at `Has Page Changed? = false` (no event/email/WP write). The official-site baseline was manually synchronized and a subsequent `comparison=unchanged` observed.
- **Export anomaly:** `active:false` at top level **contradicts the user-confirmed scheduled run**. Verify currently published/active state in the n8n UI and fresh execution records; do not assume the export alone reflects live status. `Schedule Trigger.rule.interval` still includes one unwanted empty `{}` after the 30-minute entry.
- **WordPress:** `Update a page` is **enabled** in exported nodes, targets page ID `1569`, Content expression `={{ $json.content }}`. User confirmed an isolated update kept page **Draft**. Keep it unpublished. Latest `Build WordPress Content` reads the **single approved notice from the captured official scrape**, compares exact normalized text, rejects multiple Premuda notices, and replaces the entire page. It does **not** aggregate historical DB events or read old WP HTML.

### Tested / not yet tested

| Capability | Evidence / status |
|---|---|
| TP Line live fetch, HTML extraction, baseline | **Passed**, latest selected CSS `section.content` |
| Scheduled trigger and unchanged early exit | **Passed** by user report; one scheduled execution |
| Synthetic 9401 event insertion/batch verification | **Passed** in previous supervised tests; exact current whole-chain positive path not tested |
| Gmail Approve and correct DB row update | **Passed** with one isolated synthetic event; corrected whitespace expression |
| `Approved for WordPress?` and earlier HTML generation | **Passed** in isolated synthetic test |
| WordPress Update Page | **Passed separately** against draft |
| **New snapshot-based builder → WP draft on real relevant 9401 notice** | **NOT YET VERIFIED** |
| Multiple simultaneous notices, delayed approval freshness, failed-email auto-retry | **Not supported/guaranteed**; conservative/manual handling |

### Minimal remaining launch gates — in priority order

- [ ] **Check live n8n workflow status** and delete the extra blank Schedule Trigger interval. Confirm a subsequent **scheduled** run, preferably with no change, succeeds.
- [ ] **Confirm WP target page remains Draft**, no test-only text/pinned data, and manually check `premuda_line_announcements` for stranded `pending` events or historical test rows. Only newly approved real notices are selected for rendering.
- [ ] **Observe the first genuine new 9401 interruption**: event detection and storage, one Gmail request, approval after manually verifying the official source **still matches**, strict snapshot builder and correct WordPress **draft** update. If no real notice exists, wait for one; do not fabricate a public disruption.
- [ ] **Inspect the draft** for correct Croatian text, route, source and date. Publicly publish only after the real positive path is verified. No automatic clearing of the page when notices disappear.
- [ ] While supervised, **review failed Executions and outstanding pending rows** after changes. A Gmail error after DB insertion may strand pending and cannot be recovered via a standard rerun; retry same event only after verifying official source, using the previously tested isolated approval path.
- [ ] **Before unattended/public routine use**, decide whether minimal failure notifications or a recurring manual-check commitment is sufficient. The current system cannot claim reliable unattended approval delivery.

**Current accepted limitations:** fail closed on unsupported, ambiguous, multiline or multiple 9401 notices; unknown-date event keys may persist but are blocked at WP builder; no post-email source refetch, no explicit post-publication success column, no automatic stale-notice reconciliation. Test/public output is limited by a manually approved event with a strict text match, **not** by proof of source provenance. No Jadrolinija/social publishing in MVP.

**Stop/rollback:** deactivate workflow in n8n and/or disable `Update a page`; keep WordPress Draft until the final gate passes. Do not treat absence of TP Line notices as proof of service resumption.

---

## Historical delivery plan and milestones (3–16 Nov 2026)

The following sections preserve development history, earlier acceptance criteria and older node descriptions. They are **not** an accurate snapshot of the latest uploaded workflow; refer to the checkpoint above, [Flow Guide](docs/FLOW_GUIDE.md) and [workflow reference](context/workflow.md).

## Product principle — ship a real MVP, not a fully fledged service

> **Scope guardrail (13 November 2026): DO NOT OVERENGINEER.** Optimize for the first useful outcome: an official TP Line 9401 disruption is detected, reviewed by a human, and shown accurately on **premuda.hr/stanje-linija**. Prefer the smallest working end-to-end solution over additional infrastructure, abstractions, defensive nodes or exhaustive edge-case automation.

**MVP must-have, end to end:** periodic check of the official TP Line page → identify a new relevant 9401 notice → persist it once → send one manual approval request → publish an approved, source-linked update to the status page. Include **basic** failure notification and a stop switch. Unclear, corrected, withdrawn, stale or low-confidence notices go to **manual review**, never an invented or automatic “all clear”. First poll must not silently discard an active notice; simulated data must not be emailed publicly or published.

**MVP implementation rules:**
- Reuse the existing n8n workflow, Data Tables, Gmail approval and WordPress integration; avoid redesigning working parts.
- For Milestone 1, finish **one safe end-to-end persistence test**, **one failed-write/retry test**, and prevent overlapping scheduled executions by simple configuration. No elaborate distributed locking, incident platform, failure matrix or generalized framework required for launch.
- Run a short practical smoke/shadow test before enabling public posting. Keep human approval as the safety net.
- Before proposing new functionality, ask: **“Will this directly unblock a safe TP Line 9401 → human approval → premuda.hr update?”** If not, put it in **[BACKLOG.md — Later](BACKLOG.md)** and continue toward launch.
- Safety-critical checks are *not* optional: never publish simulated or unapproved content, never claim service resumed merely because a notice disappeared, and never silently lose an active notice.

**Lean delivery sequence:** (1) finish persistence, (2) connect safe live detection + manual approval + WordPress publication, (3) schedule, monitor briefly, launch. The existing detailed M2–M5 sections below are a **technical reference/backlog**, not a mandate to build every nice-to-have before the MVP.

---

## 1. Outcome and scope

Deliver a dependable, human-approved status service for **TP Line route 9401 (Olib–Silba–Premuda–Zadar)**. It must detect new relevant official notices, avoid duplicates, request approval, and publish the approved content on **premuda.hr/stanje-linija**, with the source and affected sailing clearly identified.

### In MVP v1

- Poll the official TP Line status page on a modest schedule (initial target: ~30 minutes, after verifying n8n quotas).
- Extract readable HTML body text; compare page snapshots; route Premuda-specific material changes through Jev.
- Persist each relevant notice with a stable per-notice key; avoid replaying alerts caused by unrelated lines.
- Distinguish interruption/cancellation, delay, timetable change, explicit resumption and uncertainty. If sailing date/time/direction is missing, preserve the exact source and require human review rather than inventing details.
- Send **one** human approval request per new eligible notice, with concise Croatian copy and the official source link.
- Publish only approved, current, non-simulated records to the Premuda WordPress status page; record success/failure.
- Provide a copy-ready message for manual posting to the existing Viber Community.
- Detect and surface monitoring failures; allow the workflow to be stopped quickly.

### Explicitly out of scope for v1

- Jadrolinija route 401; automatic Viber, Facebook or Instagram publishing.
- Fully autonomous approval, social images, analytics dashboards, reliability statistics.
- A comprehensive incident-management platform; note-level identity is acceptable for v1 **only if corrections, removal and ambiguity safely route to review**.
- Public GitHub/open-source release until n8n exports are sanitized.

## 2. Definition of MVP done (launch gates)

All must be true before switching on recurring public publishing:

- [ ] A valid real TP Line fetch runs through the **new** detection branch, with pinned HTML removed and legacy whole-page-hash approval path disconnected.
- [ ] A first poll with an existing active 9401 notice is handled (not silently treated as merely a baseline).
- [ ] No new approvals for an identical notice or changes exclusive to unrelated routes.
- [ ] Zero, one, two and mixed already-stored/new 9401 notices are handled without losing any; snapshot advances **only after every relevant notice is durably stored or explicitly reviewed**.
- [ ] Missing/corrupt source, withdrawal without explicit resumption, conflicting/corrected text, low-confidence Jev and unknown sailing details **fail closed** to review/alert.
- [ ] Simulated records are blocked from email/publication by an actual gate, not merely a `TEST-` prefix or status label.
- [ ] Manual approval/rejection persists correctly. Repeated runs don't resend the same pending request; stale approvals cannot publish superseded notices.
- [ ] Approved live announcement appears once on premuda.hr with correct date, route, official source, meaningful verification timestamp and suitable caveats. Rejected/test content never appears.
- [ ] Schedule, timezone, retries/failure alerts, n8n usage limits and stop/rollback procedure are verified.
- [ ] A short live-source shadow run plus end-to-end approval and WordPress regression tests pass; human checks final public wording.

## 3. Current implementation evidence

### Verified in n8n (tests reported by user)

- Official TP Line HTTP GET and generic HTML `body` extraction tested earlier.
- `premuda_line_state` lookup by `lineKey=TPLine-9401`; `first_snapshot` inserts baseline; unchanged content skips Jev; changed unrelated 9604/842/9608 notices give Jev `NO_RELEVANT_CHANGE` and update the existing snapshot.
- New synthetic 9401 notice dated 07.11.2026 gives `RELEVANT_CHANGE`; `Prepare Premuda Event` makes notice-level `TEST-` key; announcement inserted with `approvalStatus=test`. Re-running identical notice was **confirmed blocked** by `If Row Does Not Exist`.
- An existing-event route successfully advanced the snapshot; a repeated run took `Has Page Changed? = false`.
- Two new simulated notices dated 08.11 and 09.11 were each inserted; snapshot advanced; re-run returned unchanged.
- Parallel `If Event Already Exists` path was removed because checks and writes could race / be ordered unexpectedly. Do not restore it.
- `Collect Premuda Events` Code node received two new 10.11/11.11 synthetic notices and returned **one batch containing two events**.
- `Get Stored Premuda Events` retrieved **9 rows** from `premuda_line_announcements` (filter operator=TP Line, line=9401).
- `Find Missing Premuda Events` **passed the 2-missing read-only test (13 Nov 2026)**: eventCount=2, missingCount=2, existingCount=0, both 10/11 Nov TEST eventKeys preserved, and both `isSimulation=true` flags retained. Zero-missing and mixed existing/missing scenarios remain untested.
- Old Gmail approval flow separately tested approve and reject; n8n WordPress Get/Update Page independently tested against the draft. They are **not** connected to the new branch.

### Current workflow checkpoint

```text
HTML (currently pinned synthetic text) -> Get Previous Snapshot -> Compare Snapshots
  first_snapshot -> Insert state row
  unchanged      -> stop
  changed        -> Jev - Detect Relevant Changes
    NO_RELEVANT_CHANGE -> Update Snapshot
    RELEVANT_CHANGE    -> Prepare Premuda Event
                          -> Collect Premuda Events
                          -> Get Stored Premuda Events
                          -> [next: Find Missing Premuda Events]
    NEEDS_REVIEW       -> not wired safely
```

Legacy `If Row Does Not Exist -> Insert Premuda Event -> Update Snapshot` nodes exist from an earlier test arrangement, but they are **not** the finished batch path. The historical Gmail branch and WordPress publishing must remain disconnected. Snapshot/table contents change during hands-on tests; re-inspect actual live n8n tables before manipulating rows.

## 4. Delivery milestones

### M1 — Finish reliable batch persistence (NOW)

**Goal:** A changed page is acknowledged only when all relevant events were recorded.

- [x] Extract new notice-level 9401 events and assign TEST keys.
- [x] Prove individual duplicate suppression.
- [x] Prove two new notices can be stored in a test run.
- [x] Collect events into a single batch and read the stored 9401 records.
- [ ] Run `Find Missing Premuda Events`; test 2 missing, 0 missing, and mixed existing/missing. **2 missing passed; all-existing path and True safety gate previously passed with 2 events. New 3-event read-only case passed with `eventCount=3`, `existingCount=3`, `missingCount=0` (13 Nov 2026). Mixed still not demonstrated.**
- [ ] Insert only missing records. Make sure per-item errors and partial success cannot be mistaken for a fully stored batch; avoid parallel existence checks. **True-path Insert returned two TEST rows (IDs 10, 11), and independent DB re-read confirmed both. Complete-batch verification passed for these two items; mixed/partial-error and concurrency behavior still pending.**
- [ ] Query stored events again and compare against **every** batch `eventKey`; only on complete verification update `premuda_line_state`. Ensure no-missing batches also reach verification and advance the snapshot. **Two-event happy-path verification PASSED 13 Nov 2026:** `expectedCount=2`, `verifiedCount=2`, `missingCount=0`, `duplicateCount=0`, `allStored=true`. `All Premuda Events Stored?` IF True branch also PASSED with exactly 1 batch item. False-branch routing passed with pinned incomplete-batch mock (False = 1 item). Failure handling, mixed path and snapshot transition remain untested; the real all-existing verification passed, and the downstream IF gate still needs confirmation with the real result.
- [ ] On failure, leave snapshot unchanged and alert/route to retry; ensure reruns are idempotent.
- [ ] Verify overlapping executions cannot create duplicate events (schedule concurrency/unique key strategy).

**Acceptance:** A 2-event page, mixed new/existing page, completely existing page and forced insert error all produce correct storage/snapshot behavior. No approval or publishing enabled.

### M2 — Detection accuracy and safety

**Goal:** Correct and conservative interpretation of the official page.

- [ ] First-snapshot semantics: inspect/process active relevant notices at startup; do not silently hide them when baseline is first saved.
- [ ] Ensure old current-text-only `Premuda OR 9401` prefilter does not suppress disappearance/withdrawal.
- [ ] Handle notice removed from page as **needs review**, not confirmed resumption. Explicit resumption needs its own wording and evidence.
- [ ] Test corrected notice, change of sailing/time/direction, multiple same-route notices, multiline source text and notice with no date.
- [ ] Replace `interrupted`/ `needs_review` prototype-only mapping with clear status classification, traceable source quote and conservatively worded Croatian draft.
- [ ] Validate meaningful HTML content, freshness, missing notice container/heading, HTTP errors and inconsistent AI results. Alert rather than claim `all sailing normally`.
- [ ] Persist `isSimulation` or an equivalent durable provenance flag, and enforce test protection at every outward-facing action.
- [ ] Separate current observed webpage text from public sailing status, and preserve incident/notice history.

**Acceptance:** Regression fixture matrix passes. Fail-closed paths are visible and actionable, not silent workflow stops. No test data can reach an external notification.

### M3 — Reconnect human approval

**Goal:** One reviewable email per valid, new real announcement.

- [ ] Adapt previously tested Gmail `Send and Wait for Approval` to the new event/batch workflow, **only for newly inserted eligible events**, not all stored rows.
- [ ] Use Croatian summary, affected date/direction if known, original quote, TP Line URL, detection time, proposed public text.
- [ ] Store pending, approved, rejected, needs-review, superseded states with timestamps and identifiable event key.
- [ ] Prevent duplicate pending emails after reruns, timeouts or transient failures; define retry/expiry handling.
- [ ] Before publishing, verify the approval still corresponds to the latest known relevant notice (staleness/supersession check).

**Acceptance:** One simulated new eligible test event yields one internal test approval; approve and reject paths persist correctly; repeat and superseded events do not publish. Test data stays non-public.

### M4 — WordPress status page

**Goal:** Premuda residents/visitors can check verified, approved announcements on the site.

- [x] WordPress `stanje-linija` draft and Page Get/Update connectivity tested earlier.
- [ ] Define page states: active verified notices; `no relevant notices currently published`; unavailable/unverified source; last successfully checked and source URL.
- [ ] Render distinct simultaneous notices with sailing specifics and correct date; avoid one announcement overwriting another.
- [ ] Gate publication on approval + non-simulation + freshness + still-relevant event; make writes idempotent and log failures.
- [ ] Keep the status page clearly informational and source-linked; do not imply operator-guaranteed sailing.
- [ ] Provide copy-ready Viber update for a human to share, linking to the status page.

**Acceptance:** Approved non-test updates appear once, display well on desktop/mobile, and rejected, stale or test records never appear. Failed WordPress writes can be retried safely.

### M5 — Operationalize and launch

**Goal:** Routine checks work unattended, while publication remains human-approved.

- [ ] Remove all pinned fixtures and purge/segregate test rows; rebuild verified live baseline without silently losing any active notice.
- [ ] Add schedule with `Europe/Zagreb` timezone, moderate polling cadence (~30 min initially), no overlapping runs and n8n quota/cost check.
- [ ] Notify operator on fetch/parse/Jev/Data Table/Gmail/WordPress errors; retain source URL and diagnostic timestamps without leaking secrets.
- [ ] Test full paths with synthetic inputs in a safe isolated workflow, then observe live checks without sending/publicly posting until verified.
- [ ] Confirm process for stopping workflow and correcting a mistaken public notice; document owners and response steps.
- [ ] Conduct explicit go/no-go against the definition of done above.

**Acceptance:** End-to-end live retrieval, review and approved WordPress update work with a repeatable operational checklist, and workflow failures are noticed.

## 5. Release sequencing

- **Prototype (now):** n8n manual tests, pinned synthetic notices, no public posts.
- **Internal alpha:** New end-to-end chain connected in a safe/test-only environment, manual approvals tested, no public publishing.
- **Shadow run:** Live TP Line checks with review/logging but no public posts; compare against official source.
- **MVP launch:** Human-approved, source-linked notices on premuda.hr with monitoring and recovery.
- **After launch:** Jadrolinija 401, community-channel integrations, selectively automated approval only if observed accuracy supports it.

## 6. Risks we will not ignore

| Risk | Required safeguard |
|---|---|
| Partial event insertion followed by snapshot update | Re-query and verify **all** expected event keys before advancing |
| No output from `If Row Does Not Exist` when event already stored | Batch-level verification handles the all-existing case |
| Hash identifies notice text, not the real-world sailing incident | Keep sailing details, maintain history, route corrections/resumptions to review |
| No TP Line notices / notice removed | Does not establish verified regular sailing |
| First poll happens while cancellation is active | Don't silently baseline the current notice |
| Pinned HTML or TEST key reaches production path | Hard pre-notification / pre-publication guard, separate test provenance |
| Gmail approval arrives after a later correction | Revalidate event freshness before publishing |
| TP Line redesign or n8n error | Alert, don't issue misleading all-clear |
| Concurrent n8n executions | Serialize/limit, or use durable uniqueness safeguards |

## 7. Exact next hands-on session

1. **Earlier persistence and branch tests:** Two new 9401 TEST notices dated 10/11 Nov were inserted as IDs 10/11, independently re-read, verified 2/2, and routed through `All Premuda Events Stored?` True. A pinned incomplete mock routed that IF False. The all-existing (no missing) case was also previously tested for a two-event batch.
2. **Stale execution context diagnosed (13 Nov):** After a separately queried DB read showed record ID 12, an older execution of `Find Missing Premuda Events` still consumed input ending at ID 11. Reloading the editor and refreshing `Get Stored Premuda Events` led to a correct 3-existing/0-missing result for the 10/11/12 Nov batch.
3. **Mixed-case test confirmed:** For four TEST notices dated 10/11/12/13 Nov, `Collect Premuda Events` reported `eventCount=4` and four distinct event keys. An existing n8n execution's `Find Missing Premuda Events` output reported `eventCount=4`, `existingCount=3`, `missingCount=1`; `Insert Missing Premuda Events` output contained only the 13 Nov event. A DB verification read returned 13 rows including 10/11/12/13 Nov as IDs 10/11/12/13.
4. **Batch verification logic passed on pinned DB read (13 Nov):** `Get Stored Premuda Events (Verify)` returned 13 rows and was **pinned in the editor** for safe isolated testing; executing `Verify Complete Premuda Batch` produced `expectedCount=4`, `verifiedCount=4`, `missingCount=0`, `duplicateCount=0`, `allStored=true`. This verifies correctness against the pinned copy of the DB read; it does **not** prove that the full automatic workflow executed the verification node end-to-end. In the inspected historical execution, this node was grey/not executed.
5. **Final IF branch passed (13 Nov 2026):** With `Verify Complete Premuda Batch` output pinned (`allStored=true`), `All Premuda Events Stored?` routed the one item to its **True branch**. This validates the IF gate on pinned data; it does not validate the full automatic, non-pinned workflow. **Confirmed:** User unpinned `Verify Complete Premuda Batch` without executing any node. **Current controlled-failure fixture (user confirmed):** After unpinning the successful 4-event verifier and the 13-row DB output, user restored the saved 13-record execution data to the editor, removed only record ID 13 from editable verification output, and pinned **12 simulated stored records** at `Get Stored Premuda Events (Verify)`. Actual DB still has 13 records; no deletion was performed. **Confirmed failure-logic result (13 Nov 2026):** Executing `Verify Complete Premuda Batch` against 12 pinned rows returned `expectedCount=4`, `verifiedCount=3`, `missingCount=1`, `duplicateCount=0`, `allStored=false`, with exactly `TEST-TPLine-9401-13.11.2026-761768b8` in `missingEventKeys`. This is an isolated *pinned-data* simulated missing-record test (the actual DB still has 13 rows), not a real write failure. **False gate confirmed (user report):** `All Premuda Events Stored?` routed one item to its **False branch** using a pinned `allStored=false` verifier result. This proves the IF routing on simulated input, not an end-to-end DB failure or snapshot protection in a fully active workflow. **Next one-node cleanup:** Unpin `Verify Complete Premuda Batch`'s false result without executing anything; then separately unpin the 12-row simulated DB output at `Get Stored Premuda Events (Verify)`. Keep synthetic HTML fixture pinned for future controlled tests.
6. **Still required for Milestone 1:** Test actual end-to-end gated verification (non-pinned fresh DB reads), forced/partial insert failures, duplicate/overlapping executions and atomic/uniqueness behavior, safe snapshot advancement only after complete persistence, and error alerts. Gmail/WordPress remain disconnected from test branch.

**Effort tracking:** See [TIME_LOG.md](TIME_LOG.md) for the clearly labeled retrospective 10–20 h estimate and future session log. This update does not add unmeasured hours.

**Working style:** One n8n node and one observable test at a time. Keep GitHub handoff docs current. Never commit n8n tokens, access credentials or unsanitized workflow exports.

## 8. Exported workflow wiring audit (13 November 2026)

**Evidence:** User supplied an n8n JSON workflow export with 30 nodes. The export is not committed because it contains credential references and a personal approval recipient. Workflow `active=false`. `pinData` includes the manual trigger and synthetic `HTML` page text only; the two verification nodes are unpinned, consistent with user report.

- The active batch path is correctly connected: `Prepare Premuda Event → Collect Premuda Events → Get Stored Premuda Events → Find Missing Premuda Events → Has Missing Premuda Events?`; True goes via `Expand Missing Premuda Events → Insert Missing Premuda Events` and False skips to `Get Stored Premuda Events (Verify)`; both converge at `Verify Complete Premuda Batch → All Premuda Events Stored?`.
- **Critical current gap:** `All Premuda Events Stored?` has *no outgoing connections*. Neither True nor False routes to `Update Snapshot`. The `Update Snapshot` node is instead reached from `TypeSafe AI1`'s NO_RELEVANT_CHANGE output and an older orphan `Insert Premuda Event` node. Thus new relevant verified events cannot advance the page snapshot via the active batch path. Proposed connection: only the final True branch may reach a safely guarded snapshot update; False must not update. Do **not** execute this write path while synthetic `HTML` is pinned.
- `Is First Snapshot?` True unconditionally calls `Insert row1` (baseline), then stops. If an active 9401 disruption exists on the first poll it could be silently baselined without creating an event.
- `TypeSafe AI1`'s NEEDS_REVIEW output is unconnected; there is no operational alert. Classified NO_RELEVANT_CHANGE currently updates snapshot, requiring confidence validation before production. Exceptions from `Prepare Premuda Event` and Data Table insertion have no explicit alert/error workflow.
- Read-then-insert event deduplication has no verified concurrency/unique-key protection. `isSimulation` is omitted from announcement-table writes; explicit pre-publication TEST guard will be required when email/WordPress paths are connected.
- The disconnected legacy `TypeSafe AI`, `Generate eventKey`, approval email, WordPress and older `Insert Premuda Event` path remain present. They should be archived/removed only after successful new-flow tests; do not reconnect legacy publishing paths.

**Recommended next change:** Design a TEST-safe snapshot-write guard on the final True path, then connect the final gate to the guarded update and verify against a non-writing test before allowing fresh live inputs. Preserve current synthetic HTML fixture during isolation tests. After this, test first-poll active disruption, real insertion failure/partial recovery and concurrency before marking Milestone 1 complete.

## 9. Snapshot update guard — installation and next test

On 13 Nov 2026 the user confirmed creating a Code node named `Snapshot Update Guard` after the True output of `All Premuda Events Stored?`, followed by an IF node named `Safe to Update Snapshot?` testing `$json.allowSnapshotUpdate` is true; neither IF output is connected yet. The proposed Code reads the completed batch from `Collect Premuda Events`, requires all expected keys verified exactly once (`allStored=true`, verified/expected counts match, no missing/duplicates), and blocks any simulated event (`isSimulation=true`, `approvalStatus=test`, or key prefix `TEST-`). This installation is **user-reported**, not yet checked against a fresh JSON export.

**Next isolated test:** With the four-event TEST batch pinned at `Collect Premuda Events` and the successful `allStored=true` True output pinned at `All Premuda Events Stored?`, execute `Snapshot Update Guard` only. Expected `allowSnapshotUpdate=false`, `guardReason=test_or_invalid_events`; if upstream nodes would execute, stop. `Safe to Update Snapshot?` and `Update Snapshot` remain disconnected. Following steps: test IF False routing, and separately harden the `NO_RELEVANT_CHANGE` snapshot path before enabling any writes. Unpin test data after tests.

## 10. Snapshot guard False-path verified (13 November 2026)

User executed the new `Snapshot Update Guard` with the four TEST events and verified `allowSnapshotUpdate=false`, `guardReason=test_or_invalid_events`; subsequently `Safe to Update Snapshot?` routed to **False**. This is a successful safety logic test; no snapshot write was performed.

**Next wiring action (not yet confirmed):** While `Insert row1`, `Insert Missing Premuda Events`, and `Update Snapshot` remain disabled: connect only `Safe to Update Snapshot?` **True** → `Update Snapshot`; disconnect the existing direct `TypeSafe AI1` NO_RELEVANT_CHANGE → `Update Snapshot` link until separately guarded; disconnect the old orphan `Insert Premuda Event` → `Update Snapshot` link. Do not connect the new IF False branch, unpin the synthetic HTML or enable writes yet. Confirm wiring before further tests. First-snapshot handling and unrelated-content safe snapshot path remain open.

## 11. First-snapshot safety patch (13 November 2026)

**User confirmed Step 37 wiring edits:** In n8n Editor, connected `Safe to Update Snapshot?` TRUE → `Update Snapshot`; disconnected `TypeSafe AI1` NO_RELEVANT_CHANGE → `Update Snapshot` and legacy `Insert Premuda Event` → `Update Snapshot`. This is user-reported and still needs verification via a new JSON export; database-writing nodes `Insert row1`, `Insert Missing Premuda Events` and `Update Snapshot` remain disabled.

**Step 38 requested but not yet confirmed:** To stop first-run silent baselining of an active disruption, disconnect `Is First Snapshot?` TRUE → `Insert row1` and instead attach a temporary Code node `First Snapshot Requires Review` that validates `comparison==='first_snapshot'` and deliberately throws `First TP Line snapshot requires manual review. No baseline has been saved.`. This is a fail-safe temporary stop, not completed initial baseline handling. Do not enable writes or unpin synthetic HTML. Next: implement safe first-observation detection/manual review, handle NO_RELEVANT_CHANGE snapshot tracking, and add error alerts before production.

## 12. Explicit failure handling — requested (13 November 2026)

User confirmed completing Step 38: `Is First Snapshot?` TRUE no longer feeds unconditional `Insert row1`; a `First Snapshot Requires Review` Code node deliberately throws instead. This is **user-reported, not verified by a new export**. Snapshot-writing nodes remain expected disabled and synthetic HTML pinned.

**Step 39 user-confirmed complete (13 Nov 2026):** User reports adding both Code nodes: `Stop - Incomplete Batch` connected to `All Premuda Events Stored?` FALSE, throwing expected/verified/missing/duplicate counts and missing keys; `Stop - Needs Review` connected to `TypeSafe AI1` NEEDS_REVIEW, throwing lineKey/page hash. **Not independently verified by an updated n8n export.** Error throws surface in execution history but do not themselves alert an operator; error-trigger notification workflow and low-confidence Jev route handling remain open.

**Next Step 40:** Request updated *sanitized* n8n JSON export for full wiring audit before enabling database writes. Check guard bypass, new stop branches, first-snapshot branch, original `NO_RELEVANT_CHANGE` write path, actual disabled states and pinned test data. Keep `Insert row1`, `Insert Missing Premuda Events` and `Update Snapshot` disabled; synthetic `HTML` pinned. Do not enable automatic executions or public publishing yet.

## 13. Updated JSON export audit (13 November 2026)

**Confirmed directly from user's newly supplied export (35 nodes, `active=false`):** `HTML` and manual trigger are the only pinned nodes. `Insert row1`, `Insert Missing Premuda Events` and `Update Snapshot` are disabled. Main flow is correctly wired through batch verification and `All Premuda Events Stored?`; True → `Snapshot Update Guard` → `Safe to Update Snapshot?` True → `Update Snapshot`. Final False → `Stop - Incomplete Batch`. `TypeSafe AI1` NEEDS_REVIEW → `Stop - Needs Review`. First-snapshot True → `First Snapshot Requires Review`. **No other connection enters `Update Snapshot`**, so previously found bypasses are removed. Disconnected legacy approval/WordPress nodes remain present but unreachable from the manual-trigger root.

**Remaining blockers / priorities:**
- `Prepare Premuda Event` unconditionally emits `TEST-` keys, `approvalStatus=test`, `isSimulation=true`; therefore all current batches are intentionally rejected by the snapshot guard, including when HTML is unpinned. Must design safe live-event mode with explicit handling of unknown/status `needs_review`, and retain hard block on simulated data before writes/publication.
- First snapshot deliberately errors rather than initializing; implement safe first-observation and manual-review baseline procedure before automatic operation.
- `TypeSafe AI1` NO_RELEVANT_CHANGE is disconnected, so irrelevant page changes are not checkpointed; low-confidence routing is not explicitly configured in this node. Design separate safe no-relevant-change handling rather than reconnecting to `Update Snapshot` directly.
- Add operator alerts for errors/manual-review and partial database failures, and verify concurrency/uniqueness handling. A test-only pinned incomplete-read exercise does **not** simulate a failed database insert.
- Only a manual trigger exists; scheduler, Gmail approval and WordPress/Viber publishing remain outside the active path. All rows/test fixtures must be reviewed and unpinned before live use.

**Recommended next task:** Implement a safe notification for `Stop - Needs Review`, `First Snapshot Requires Review`, and batch failures (e.g. n8n Error Trigger workflow), then address controlled live data and startup behavior. Do not enable write nodes or remove test pins until these safety gaps are handled. This was an audit, not a completed production milestone.

## 14. Lean M1 persistence smoke test passed (user report, 13 November 2026)

**Passed:** User enabled `Insert Missing Premuda Events` and reran the manually triggered workflow with pinned synthetic HTML containing five 9401 notices dated 10–14 November. User confirmed results matched expectations: `Find Missing Premuda Events` saw one missing (14 November), database insert returned a new row, fresh `Verify Complete Premuda Batch` returned `expectedCount=5`, `verifiedCount=5`, `allStored=true`; `Snapshot Update Guard` rejected the TEST batch and `Safe to Update Snapshot?` took False. An earlier run with the insert node inadvertently disabled produced `expected=5, verified=4, missing=1` and failed through `Stop - Incomplete Batch`; enabling the node and rerunning recovered without losing or double-inserting events.

**Scope decision:** Treat batch persistence as sufficiently smoke-tested for the *MVP test phase*; do not add more verification nodes or exhaustive failure cases. This was a disabled-node recovery, **not** a real failed database insert. Live non-simulated snapshot advancement, source interpretation, sequential scheduling, manual approval, and WordPress publication still require end-to-end testing before launch. Existing `HTML` fixture is pinned and `Update Snapshot`/`Insert row1` are disabled. To minimize test-write risk, re-disable `Insert Missing Premuda Events` before unpinning `HTML` for the first read-only live-source shadow run. Keep external publishing disconnected.

**Next lean milestone:** Check actual TP Line HTML extraction/classification in a read-only shadow run; then enable a small controlled live path through human approval → WordPress, with essential safety gates. Handle non-overlapping executions when enabling the scheduler rather than engineering a lock system now.

## 15. First live-source shadow run exposed old simulated snapshot (13 November 2026)

**Observed user-provided TypeSafe AI1 output:** Live TP Line HTML extraction showed notices for unrelated routes 9604, 9808, 9406 but no 9401/Premuda notice in that observation. The saved `premuda_line_state` previous snapshot was *synthetic*, with fake Premuda 9401 cancellations dated 6–9 Nov. Jev conservatively classified the live-vs-test comparison as `NEEDS_REVIEW` with 0.79 confidence, causing `Stop - Needs Review` to throw; no snapshot update occurred. This is expected: disappearance must not automatically mean resumption.

**User's next action (not yet confirmed):** In n8n Data Tables manually edit the *existing* `premuda_line_state` row for `TPLine-9401`, using the actual live `Compare Snapshots.currentPageText` (exact complete string), `pageHash=7568662`, `lastCheckedAt=2026-11-13T18:27:07.963Z`. This is a one-off replacement of a known fabricated baseline, **not** a verified operational-status claim. Keep `Insert row1`, `Insert Missing Premuda Events`, `Update Snapshot` disabled; keep `HTML` unpinned and Gmail/WordPress disconnected. Rerun manually; if source unchanged expect `comparison=unchanged` and `Has Page Changed?` False. If source changed, inspect. Do not automate baseline reset or remove true historical notices for convenience.

## 16. Approval wiring safety audit — 37-node export (13 November 2026)

New user export confirms `active=false`, HTML unpinned, `IS_SIMULATION=true`, guarded batch → candidate → cloned Gmail → approval status update wiring, and disconnected WordPress publishing. Critical discrepancy: the reused `Save Approval Decision` node is **enabled** while `Approve Premuda Notice` is disabled. Disable it immediately; otherwise a bypassed/disabled Gmail step can feed an unexpected response to an active DB update and map it to `needs_review`. The two Gmail send-and-wait nodes share the same exported `webhookId`; resolve before a real approval callback. Per-item `$('Prepare Approval Candidates').item.json.eventKey` must be verified after actual Gmail wait/resume. Stored pending events that fail email delivery are not retried by the current `missingEvents`-only selection; solve minimally with a persisted notification state before enabling approval and snapshot update. Stay lean: no elaborate queuing or unrelated workflow nodes.

## 17. Scope shift — wire the complete vertical slice before more isolated tests (13 Nov 2026)

User explicitly asked to skip a couple more isolated tests and **complete the full TP Line → human Gmail approval → decision persistence → WordPress vertical slice first**, then return to a single controlled end-to-end test and deferred edge cases. No more per-node mock/pin exercises while wiring. This does **not** authorize public publishing or waiving minimal safety gates. Existing Gmail rejection-only isolation test passed; event key pairing and approval-update persistence remain unverified.

**Near-term build order:** (1) branch approved decisions through IF with strict approved/9401/TP Line/interrupted/non-TEST checks; (2) construct escaped, source-linked WordPress HTML for a single latest approved notice (prototype limitation: one latest notice overwrites earlier notices; do not publish publicly until multiple-current-notice behavior is assessed); (3) connect to existing WordPress Update Page ID 1569, set content from input and keep the node disabled during construction; (4) ensure Gmail and Save Approval Decision stay disabled until controlled test, simulation remains true, workflow inactive; (5) close minimal approval email retry / snapshot checkpoint gap and test one complete approval→draft-post path; (6) only then enable live data and schedule plus basic error notification. Do not add distributed locking or a framework.

**Safety:** The original `Update a page` node is enabled in the last export but unreachable; disable it **before** connecting the new branch. Disconnect unused `Get a page` → `Update a page` edge so dynamic input has one route. New IF False must terminate without WordPress call. Simulated/pinned candidates must not be able to update an actual public page. Unpin any test fixture at `Prepare Approval Candidates` before a controlled run.

## 18. WordPress branch user-confirmed; schedule wiring next (13 Nov 2026)

User reports completing lean Step 56 in n8n: disabled `Update a page`, disconnected its old `Get a page` predecessor, added `Approved for WordPress?` IF after `Save Approval Decision` (True only for `approvalStatus=approved`), inserted `Build WordPress Content` Code node that rejects non-TP-Line-9401, non-interrupted, TEST-prefixed or missing-text/invalid-source records and HTML-escapes the announcement, then connected Code → existing WordPress `Update a page` (page 1569, content from `$json.content`). WordPress update remains disabled. **User-confirmed, not yet independently exported/tested.** This renders one notice and would overwrite previous live notices; must address before public publishing if more than one current announcement is possible. No live email, DB decision write, snapshot update or WordPress publication is authorized yet.

**Next requested Step 57 (construction only):** Add a separate `Schedule Trigger` feeding the existing `HTTP Request` alongside the manual trigger; set every 30 minutes and workflow timezone Europe/Zagreb, keep whole workflow **inactive**. No execution. Then add minimal error notification and agree one controlled E2E test. Do not switch simulation off, enable write/send/WordPress nodes or activate the schedule prematurely.

**Important pre-live safeguard that remains open:** Snapshot update currently branches from `Safe to Update Snapshot?` True in parallel with Gmail approvals. It can advance before the email send/decision; since approval candidates are selected only from `missingEvents`, a Gmail failure could strand a stored pending event. Keep either a clear manual-recovery path plus alerting, or minimal durable approval-request bookkeeping; do not build a queue but do not declare live reliable until this is addressed. `Save Approval Decision` eventKey item-linking and status-output shape still need validation in the consolidated end-to-end test. Keep the MVP scope principle.

## 19. Scheduler added; basic error email next (13 November 2026)

User confirmed adding a separate n8n Schedule Trigger feeding the existing HTTP Request, interval **every 30 minutes**, timezone **Europe/Zagreb**, and keeping main workflow **inactive**. This is user-reported, not verified in a new export. Gmail, `Save Approval Decision`, `Update Snapshot`, and WordPress publishing remain disabled, `IS_SIMULATION=true`.

**Step 58 requested, not yet completed:** Create a separate `Premuda - Error Alerts` n8n workflow consisting of **Error Trigger → Gmail Send** (ordinary Send, not approval). Reuse existing Gmail credentials and recipient; include workflow name, last failed node, error message and execution URL from Error Trigger's `$json` in the message, with fallbacks for trigger-level failures. Save and select this in the main workflow's **Settings → Error workflow**. n8n Error Trigger runs only on failures from automatic executions, **not manually triggered test executions** (per current official n8n documentation). Keep main workflow inactive; test this through controlled automatic failure only later, not with public posting enabled.

**Next:** Fix minimal approval retry gap: verified/persisted pending events should remain discoverable for Gmail send retry even after source snapshot advances, while avoiding duplicate approvals. Then review safe data transformation/status updates before a single deliberate end-to-end test. Do not reintroduce complex queue/incident management.

## Decision: Defer separate Error Trigger workflow (13 Nov 2026)

User challenged Step 58 as overengineering and chose a **lean supervised pilot**. **Do not block end-to-end MVP wiring on creating a separate `Premuda - Error Alerts` / Error Trigger → Gmail workflow.** Move automated error alerts to Later. During the initial *supervised* pilot, manually inspect n8n Executions and stop the workflow when failures occur; do not represent this as an unattended monitored service. For a fully unattended recurring/public service, choose a lightweight way to surface errors before relying on it as dependable (built-in alerts if available, or the separate error workflow later).

**Immediate priority:** Finish connected approval→decision→WordPress vertical slice, address the **minimum** event-key and simulation/approval gates, and run one controlled full end-to-end test. Keep workflow inactive and sends/writes/publication disabled during construction. Do not create new alert nodes/workflows now.

## 20. Workflow simplification audit — 39 to 31 nodes (13 Nov 2026)

**Latest user-uploaded export has 39 nodes, is inactive, timezone Europe/Zagreb, 30-minute Schedule Trigger, only manual trigger pinned, `IS_SIMULATION=true`.** Audited every connection and searched every other node's parameter/code references. **Eight legacy/orphan nodes can safely be deleted** (user has been advised but deletion is *not yet confirmed*): `TypeSafe AI` (old, not `TypeSafe AI1`), `Generate eventKey`, `IF — Relevant to Premuda?`, `If row does not exist`, `Insert Premuda Event`, `If Event Already Exists`, `Get a page`, `Insert row1`. They are unreachable from both triggers and have zero references from retained nodes. Expected after removal: 31 nodes. Keep the current new-branch `TypeSafe AI1`, batch storage/verification, `Snapshot Update Guard`, the three fail-closed Stop nodes, Gmail and WordPress branch, and both triggers.

**Two important issues spotted in export (do not defer to 'Later'):** `Update a page` WordPress node is **enabled** despite ongoing test-only mode; disable before any future run. Its `updateFields.content` is literal `{{ $json.content }}` without the usual n8n leading `=` expression marker, so check WordPress Content is actually in Expression mode (should serialize as `={{ $json.content }}`). `Build WordPress Content` Code node exports no `mode`, whereas source relies on `$json` and returns a single object, consistent with **Run Once for Each Item**; inspect the n8n mode and switch if needed before running it.

**Still unresolved but not grounds for deleting further nodes:** `NO_RELEVANT_CHANGE` route currently ends (no snapshot update); live-mode approval candidate selection based only on `missingEvents` can strand a pending email if delivery fails; snapshot update fans out in parallel before approval; WP currently renders one notice at a time (may overwrite existing notices). Do not overengineer; prioritize a controlled E2E smoke test and minimum safe publication gates.

## Audit: simplify TypeSafe AI1 → WordPress (16 Nov 2026)

Audited **actual uploaded `Premuda - Line Status Monitor (3).json`**, the latest supplied export (not live editor). It contained 39 nodes, **22 reachable starting at `TypeSafe AI1`**, including branches to error/review, snapshot and WordPress. User may since have removed eight obsolete nodes, first-snapshot nodes, and simulation code; unverified in a newer export.

**Keep core functions:** `TypeSafe AI1`, `Prepare Premuda Event`, deduplication against `premuda_line_announcements`, insert missing event rows, checkpoint `Update Snapshot`, `Approve Premuda Notice`, `Save Approval Decision`, `Approved for WordPress?`, `Build WordPress Content`, `Update a page`, and a fail-closed review path. Keep batch-awareness because multiple cancellations/dates may appear in one scrape.

**Six nodes that are legitimate simplification candidates as a coordinated refactor, not standalone deletions:** `Get Stored Premuda Events (Verify)`, `Verify Complete Premuda Batch`, `All Premuda Events Stored?`, `Stop - Incomplete Batch`, `Snapshot Update Guard`, `Safe to Update Snapshot?`. These formed an extra post-insert re-read/verification layer and test/simulation guard. Could replace with one clear fail-closed batch completion check in `Prepare Approval Candidates` based on successful insert results and expected missing event keys, plus orderly snapshot advancement. **Never delete until their downstream references and edges are rewired.** Suggested conservative structure: Jev relevant → event extraction → collect → get existing → find missing → IF has missing → expand → insert → validate saved keys / prepare approval candidates → split to snapshot update and Gmail wait → DB decision → IF approved → escaped WordPress content → WP Update. IF no missing → checkpoint snapshot without email. Jev `NO_RELEVANT_CHANGE` → checkpoint snapshot without email. Jev review → stop.

**More aggressive redesign (not first recommendation):** use Data Table `If Row Does Not Exist` on each eventKey in place of five get/compare/expand nodes, but requires redesign of **batch-complete snapshot checkpoint**, handling all-duplicate events and multiple-date batch inserts; not a drop-in deletion. If snapshot advances before all events are persisted, a partial failure may lose events. With existing current fanout, snapshot may advance before Gmail is sent, and pending stored notices won't be retried automatically; supervised pilot needs explicit manual recovery/retry.

**Important defects to fix before controlled E2E:** (1) Latest export shows `Update a page` **enabled**; disable until final dry run. Its Content is stored as raw `{{ $json.content }}` not the exported expression form `={{ $json.content }}`; set the Content field to Expression mode. (2) `Build WordPress Content` has no `mode` exported (default n8n Code is `Run Once for All Items`) but uses `$json` and returns a single item object: configure **Run Once for Each Item**. (3) `Save Approval Decision` relies on `$('Prepare Approval Candidates').item.json.eventKey`; validate item linking across Gmail resume and verify DB Update outputs a complete row for WP gate. (4) `NO_RELEVANT_CHANGE` has no snapshot checkpoint. (5) `Prepare Premuda Event` marks delays/resumptions/updates as `needs_review` while the guard only allows `interrupted`, so current downstream doesn't handle all Jev relevant cases; removed cancellation has no new line and throws. (6) existing WP template replaces entire page and isn't safe for multiple current incidents. Minimize scope: support confirmed interruptions first; manual review for removals/other changes; launch supervised.

**Next action:** Ask user whether to do targeted six-node refactor now or retain the already-tested batch validation until first end-to-end run. Prioritize correct vertical slice over arbitrary lowest node count; never delete connected nodes individually.
