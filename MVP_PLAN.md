# Premuda Line Monitor — MVP Delivery Plan

**Owner:** Društvo Premujana / premuda.hr  
**Last reviewed:** 13 November 2026  
**Status:** Prototype under test — not production-ready  
**Canonical plan:** This file. Use [BACKLOG.md](BACKLOG.md) for additional ideas and [context/next-session.md](context/next-session.md) for the exact next hands-on action.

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
- [ ] Run `Find Missing Premuda Events`; test 2 missing, 0 missing, and mixed existing/missing. **2 missing PASSED (13 Nov 2026); 0 missing and mixed remain.**
- [ ] Insert only missing records. Make sure per-item errors and partial success cannot be mistaken for a fully stored batch; avoid parallel existence checks. **`Has Missing Premuda Events?` True branch and `Expand Missing Premuda Events` passed. `Insert Missing Premuda Events` returned two created rows (IDs `10` and `11`) for TEST notices dated 10/11 Nov; independent `Get Stored Premuda Events (Verify)` output also showed both rows with matching keys, text and `approvalStatus=test` (13 Nov 2026). Full-batch key-verification Code test remains pending; no snapshot advance confirmed.**
- [ ] Query stored events again and compare against **every** batch `eventKey`; only on complete verification update `premuda_line_state`. Ensure no-missing batches also reach verification and advance the snapshot. **Two-event happy-path verification PASSED 13 Nov 2026:** `expectedCount=2`, `verifiedCount=2`, `missingCount=0`, `duplicateCount=0`, `allStored=true`. `All Premuda Events Stored?` IF True branch also PASSED with exactly 1 batch item. False-branch fail-closed test, all-existing/mixed paths and snapshot transition remain untested.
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

1. **Confirmed 13 November 2026:** `Find Missing Premuda Events` returned 2 missing (2/0) for 10.11 and 11.11 TEST events; `Has Missing Premuda Events?` True branch and `Expand Missing Premuda Events` passed.
2. **Confirmed:** Missing-only Insert created rows IDs 10 and 11. Independent `Get Stored Premuda Events (Verify)` re-read both records. `Verify Complete Premuda Batch` returned `expectedCount=2`, `verifiedCount=2`, `missingCount=0`, `duplicateCount=0`, `allStored=true`. No snapshot advance is confirmed.
3. **Confirmed:** `All Premuda Events Stored?` IF True branch passed (1 item; expected=2, verified=2). **New finding:** On subsequent workflow rerun, `Has Missing Premuda Events?` correctly routes to False because both TEST records are now stored. This False output is currently unconnected, so the flow ends before full-batch verification. **Next one-step action:** Wire `Has Missing Premuda Events?` False directly to the existing `Get Stored Premuda Events (Verify)` Data Table Get, bypassing Insert, so the all-existing batch can reach the same full-batch verification. Verify wiring before running; do not update snapshot yet.
4. **Export inspection checkpoint (13 Nov 2026):** n8n workflow JSON confirms `Has Missing Premuda Events?` False output is already wired directly to `Get Stored Premuda Events (Verify)`, and Insert True output reaches the same verification read. `Get Stored Premuda Events (Verify)` has `executeOnce=true`. **Connections verified from export, not yet execution-tested** on the all-existing route. `Verify Complete Premuda Batch` currently has pinned mock output (`allStored=false`, `verifiedCount=1`, `missingCount=1`) for gate testing; pin missing full `eventKeys` / `lineKey`. Next one-node action: Execute only `All Premuda Events Stored?` with this mocked upstream output, expect False=1, True=0; then unpin mock. Later test real all-existing route, mixed/forced insert error, and concurrency; do not advance snapshot.
5. Keep Gmail, WordPress and other outward-facing actions disconnected while simulation records lack a persisted `isSimulation` safeguard.

**Working style:** One n8n node and one observable test at a time. Update this plan and `context/next-session.md` when milestones change. Never commit n8n tokens, access credentials or unsanitized workflow exports.
