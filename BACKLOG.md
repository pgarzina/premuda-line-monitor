# Backlog — deployed MVP checkpoint 20 December 2026

**Immediate acceptance completed for supervised use:** scheduled executions observed; possible interruption manual review and first real production FB/IG Stories confirmed after credential repair and retry. Keep schedule active. Monitor real errors; no fabricated production test. See [handoff](context/next-session.md).

**Deferred unless operationally needed:** error notifications; move multi-candidate safeguard earlier / implement multiple approvals; pending recovery; per-platform results/idempotency and partial recovery; bounded IG readiness handling; approval freshness; repeated rejected/timeout manual review prompts; exact sailing identity; timestamp semantics; long notice fit; isolate shared WP/tables for mock tests. Future: Jadrolinija, improved status page, HAK, Viber. Owner prefers grouped steps and no overengineering.

---

## Historical backlog (older launch blockers superseded)

# Premuda Line Monitor — MVP & Improvement Backlog

**Current priorities: 26 November 2026.** User confirmed **one supervised Stories-only E2E pass**: WordPress updated and both TEST Facebook and TEST Instagram Stories were published from the main n8n workflow. Feed posts have been superseded, Gmail is still the working approval path, and production Stories are **not live/verified**. [Next-session handoff](context/next-session.md).

## Next session — Telegram → regression suite → cleanup → production destinations

- [x] Convert social output from feed posts to **Stories only** in existing main workflow; one supervised E2E PASS for TEST FB + IG Stories plus WordPress.
- [x] Use a branded blank white-panel Story template plus dynamically rendered full `announcementText`, rather than a static “visit site” image.
- [ ] **Implement and TEST Telegram approval** as mobile alternative to Gmail, keeping Gmail rollback until authorized-chat, Approve, Reject, timeout/resume behavior pass.
- [ ] **Regression**: unchanged notice and event dedupe; unrelated route; new/updated interruption; reject/timeout; `NOTICE_REMOVED` WordPress-only; new interruption after removal; short and long Story text fits; missing/invalid source fails safely.
- [ ] **Failure recovery**: test FB Story success + IG failure and the inverse, timeout/retry ambiguity, check media IDs/posts before any retry. Do not republish successful destination.
- [ ] **Cleanup**: inspect fresh n8n JSON after final Story changes; remove obsolete disconnected production/feed/test nodes, rename misleading `Post1` names, simplify unused caption fields, verify WP media upload returns public `source_url` and Wait unit Seconds.
- [ ] **Go-live gate**: unpin simulated `HTML`, restore official source and WP status page/snapshot, confirm schedule, test credentials and correct account IDs, rotate exposed tokens, then switch **connected** social nodes from TEST FB `1417921358073660` / IG `17841459939870477` to **production** FB `940640762465985` / IG `17841480228342502` only after explicit review.

The removed `Social Publish Enabled?` / `publishMode` is not a remaining safety gate; existing approval and TEST account IDs must be checked before a run. TEST accounts are publicly visible; label synthetic inputs.

## Previous priorities — 22 November 2026 (historical; several regression cases still outstanding)

**Earlier checkpoint: 22 November 2026.** Both synthetic **full E2E** and a user-reported **live TP Line E2E** worked with WP, approval and TEST FB/IG; no more basic Meta credential setup required. The three remaining tests are the next work, **not** a reimplementation of a separate test publisher. [Next-session](context/next-session.md).

## Next — three grouped tests

- [x] Fix Facebook TEST token: generate System User token with `pages_manage_posts`, `pages_read_engagement`, `pages_show_list`, retrieve and use **Page** token; TEST FB publishing successful.
- [x] Run **full** n8n canvas workflow with fresh synthetic notice, Gmail approval, WordPress update, TEST FB/IG feed posts. Verified.
- [x] Unpin `HTML` and run new complete workflow against actual TP Line announcement. User reported success.
- [ ] Test **unchanged source** → no duplicate event/email/WP/social.
- [ ] Test **`NOTICE_REMOVED`** → WordPress-only update, never announce restoration.
- [ ] Test **fresh notice after removal** → one new approved event and WP+TEST FB/IG posts.
- [ ] Review latest n8n export/activation, snapshot, WordPress page 1569 visibility, any pinned data, schedule, Meta account isolation, and normal social safety gate before real public rollout.
- [ ] Minimal supervised FB/IG partial-failure recovery, token security/rotation, pending approval reconciliation; upstream event-key dedupe is not per-platform post idempotency.
- [ ] **Optional post-MVP:** automatically publish IG Story + FB Story in addition to feed, as **two extra independent Meta API requests**, using one approval and a 9:16 graphic. Research: [social-publishing](context/social-publishing.md). No Stories added yet.
- [ ] Final branded image / better FB link preview; Jadrolinija/Viber later.

---

## Previous backlog status — through 19 November (historical)

**Current priorities: 19 November 2026.** Facebook and Instagram **TEST publication succeeded** on 18 November. The main production social branch remains `dry_run`. See [next-session](context/next-session.md) for exact continuation and [social-publishing](context/social-publishing.md) for credentials/account history.

## Do next (batch work)

- [x] **TEST Facebook + Instagram posts visibly published** with fake ferry notice and Premuda photo; no Meta authentication rework needed for this smoke test.
- [ ] Inspect/export the working separate TEST publisher workflow (no repeated publishing during inspection).
- [ ] Create **isolated full-monitor E2E TEST copy** using manual trigger and source fixture, TEST data tables, TEST social assets, Gmail approval; no production WP write, schedule, or database writes.
- [ ] Test approve/reject, new/updated/duplicate/removed/unrelated notices; inspect actual FB/IG captions, result IDs and side effects.
- [ ] Address **minimal partial-publication recovery** and source freshness before unattended production social output; upstream event dedupe already exists.
- [ ] Replace temporary IG photo with **one** branded generic notice template; polish FB preview if useful.
- [ ] Confirm FB Page token stability/expiry and outstanding rotation of previously exposed third-party Page tokens.
- [ ] Verify WordPress page 1569 visibility/status and the active n8n production version before any go-live switch.

**Later:** Jadrolinija, Viber, broad analytics and sophisticated retry/monitoring infrastructure. User explicitly prefers fast, consolidated implementation steps without overengineering.

---

## Prior backlog entries (historical)

**Last updated:** 18 November 2026
**Active workstream:** Isolated Facebook/Instagram publishing smoke test. Read [current handoff](context/next-session.md) and [Meta test setup](context/social-publishing.md) before acting. Older sections below describe historical checkpoints and should **not** override this list.

## Current priorities — 18 November 2026

**Now (group actions; no one-toggle-at-a-time guidance):**
- [ ] Confirm `Meta - Premuda Facebook TEST` holds a valid current Page token for `1417921358073660`; check revocation/rotation of Facebook tokens previously exposed in chat.
- [ ] Create **separate manual-only** `Premuda Social Publisher TEST` n8n workflow with mock approved event, obvious **TEST** caption and **only TEST Meta credentials/IDs**. Keep main monitor `dry_run`.
- [ ] Set cloned IG Wait explicitly to **20 seconds**, check container `FINISHED`, export JSON for review **before** publishing.
- [ ] Publish **once** to TEST FB and TEST IG, inspect both resulting IDs/feeds. TEST feeds are public; no simulated notice on production accounts.
- [ ] Clone a fully isolated full-monitor test (mock TP Line HTML; separate test Data Tables; no production WordPress writer or 30-min schedule), and verify approve/reject/update/remove, event dedupe and mixed success.
- [ ] Choose minimum safe handling for partial publication/uncertain Meta responses and stale approvals before any production auto-publish; do **not** redo upstream event deduplication.
- [ ] Replace temporary Premuda JPEG with a **single** branded generic notice image; retain dynamic caption.

**Current verified foundation:**
- [x] 40-node 18 Nov export with live-source 30-minute trigger, per-event storage/dedupe, WordPress replacement and Gmail approval.
- [x] FB TEST Page visible through Graph API with `CREATE_CONTENT`/management tasks.
- [x] Instagram TEST linked to FB TEST; dedicated Employee System User token successfully reads test username.
- [x] FB/IG nodes connected only to social IF **True**; **False** stops; main caption builder outputs `dry_run`.
- [x] Production IG media-container creation/readiness check tested previously **without** publishing.

**After first test (later):** minimal platform publish-state handling, source freshness recheck, pending-Gmail recovery, error alerts; Jadrolinija 401, Viber, analytics and general release packaging remain outside this immediate effort.

**Security:** prior chat included three complete Page access tokens. Treat them as exposed until revoked/rotated; never commit tokens or unredacted workflow exports.

---

## Archived backlog checkpoints — 17 November 2026 and earlier

**Project:** Stanje linija / Premuda Line Monitor  
**Last updated:** 17 November 2026  
**Owner/operating context:** Društvo Premujana, premuda.hr  
**Purpose:** Monitor relevant sailing disruptions for Premuda, request approval, and eventually publish trustworthy announcements to the community.

> **Planning note (13 Nov 2026):** The current ordered MVP milestones, release gates, and precise next test live in **[MVP_PLAN.md](MVP_PLAN.md)**. This backlog retains implementation details and post-MVP ideas; some earlier sections describe historical/legacy approaches, not the live test-branch architecture.

## Current priorities — supervised draft pilot (17 November 2026)

This short list is the **active** backlog, audited against the 30-node `Premuda - Line Status Monitor(2).json` export. Older sections below are historical and may describe removed prototype nodes.

**Must address next (combine related edits; no unnecessary micro-steps):**
- [ ] **Verify live schedule activation vs export:** user observed a Schedule Trigger execution, but the export says `active:false`. Confirm from n8n UI and latest Executions.
- [ ] **Remove trailing empty interval `{}`** from 30-minute Schedule Trigger rule; keep one interval.
- [ ] **Keep WordPress page 1569 Draft** and verify no TEST content or remaining pinned output. `Update a page` node is enabled in export.
- [ ] **Supervised first genuine TP Line 9401 interruption** → Jev route → notice persistence → Gmail approval → strict `Build WordPress Content` → WordPress draft. Inspect generated date/route/source and page output before publishing publicly.
- [ ] **Check failed runs + pending announcements manually.** Snapshot may advance before Gmail delivery; the candidate selector only emails newly missing events. Existing `pending` must be manually replayed/recovered after verifying the official page.
- [ ] **Explicitly decide launch monitoring responsibility:** fail-closed errors are visible in Executions but no automatic error notifications exist. Defer automation until justified, but do not call the system “unattended reliable”.
- [ ] **Keep ambiguity fail-closed:** new source with multiple 9401 lines, a notice spanning several lines, unknown date, or withdrawal without explicit confirmation must not produce an unsupported public claim.

**Already done / no need to repeat:** source extraction, manually synced baseline, unchanged-page scheduled run, batch persistence read-back, isolated Gmail approval+DB update, separate WordPress draft write. New snapshot-based builder not yet positive-tested.

**Later (not required to validate the first pilot):** automatic retry/error workflow, robust multiline incident parser, separate batch approval, multi-notice publication, source re-fetch on approval, stateful active/resolved notices, Jadrolinija 401, Viber/Instagram/Facebook integrations, open-source packaging, analytics. Keep MVP simple.

---

## Historical backlog (earlier November 2026)

## Later — explicitly deferred to avoid overengineering

**Default: Later unless the feature directly blocks safe launch.** The MVP is **one operator (TP Line), one route (9401), one human approval workflow and one WordPress status page**, plus simple scheduled checks and failure notification. Technical detail below is background/reference, not a requirement to build all of it immediately.

- [ ] Add Jadrolinija route 401 and secondary-source cross-checking.
- [ ] Automate posting to Viber, Facebook or Instagram, and generate branded social images; **manual Viber sharing is fine for v1**.
- [ ] Replace human approval with automatic decisions or advanced AI confidence scoring and evaluation dashboards.
- [ ] Build a full incident lifecycle model, incident-version reconciliation, rich sailing metadata or complex correction/resumption automation; use **manual review** for uncertain updates in v1.
- [ ] Build distributed locks, sophisticated transaction/retry orchestration or a generalized queue; first use serialized execution and a small practical failure/retry test.
- [ ] Build exhaustive regression suites, chaos testing, observability dashboards, uptime statistics and incident analytics; use a short smoke test and basic error email.
- [ ] Create an admin UI, subscriber notifications, public API or historical performance dashboard.
- [ ] Prepare public/open-source packaging, contribution templates and polished installation automation after the useful service launches.

**Do not defer minimum safety:** human approval, a reliable source link, test-data/publication separation, conservative handling of unknown/withdrawn notices, safe first-poll behavior, simple alerts, and preventing a lost event from being treated as processed.

See [MVP_PLAN.md — Product principle](MVP_PLAN.md) for the scope decision. If future work is nice-to-have rather than launch-blocking, add it here instead of introducing another pre-launch milestone.

---

## Agreed MVP design

- **Platform:** n8n Cloud, initially manual approval; later selective automatic publishing.
- **Sources:** Start with TP Line status page (`https://www.tp-line.hr/hr/stanjelinija`); add Jadrolinija route 401 later. HAK may be useful as a secondary check.
- **Relevant service:** TP Line route **9401** (Premuda); Jadrolinija route **401** once integrated.
- **Detection:** HTTP Request → HTML extract full `body` text → IF text includes `Premuda` OR `9401` → Jev classifies the entire text. Avoid hard-coded TP Line CSS selectors in v1.
- **Categories:** Cancellation/suspension, delay, timetable change, confirmed resumption, no relevant notice, or needs review.
- **Safety:** No unattended publication in MVP. Approve/reject by email, preserve official source and original wording.
- **Distribution goal:** premuda.hr status page, Facebook, Instagram, Viber Community; investigate feasibility and commercial limitations of Viber automation.

## Already working (prototype)

**Newer test-only branch verified starting 6 Nov 2026:** `premuda_line_state` first snapshot insert / unchanged / changed, second Jev relevant-vs-irrelevant comparison, snapshot update after irrelevant change, `Prepare Premuda Event` TEST-key generation, and one test-only announcements insertion. The older nodes below document separately tested legacy functionality, not an integrated production workflow.

- [x] HTTP Request retrieves TP Line HTML.
- [x] HTML node extracts page body text.
- [x] IF node skips pages without `Premuda` or `9401`.
- [x] Jev categorizes tested content; low-confidence fallback configured around 0.90 for testing.
- [x] Code node creates an `eventKey` from normalized page text.
- [x] n8n Data Table `premuda_line_announcements` stores events and prevents identical keys being inserted twice.
- [x] Gmail approval request can be approved or rejected.
- [x] Data Table `approvalStatus` updates to `approved` or `rejected`.
- [x] Historical examples and simulated notices used for tests; workflow should remain inactive for public publishing.

## Before enabling real alerts or publishing — important

- [ ] **Fix event identity/deduplication.** Current key hashes the *whole page*. A new unrelated 9604 notice changes the hash and may trigger another approval request for an unchanged 9401 cancellation. Define separate **incident identity** (operator + route + sailing date/time/direction when known) and **notice version/status**. An update to the incident should be distinguishable from an unrelated webpage edit. Use manual review when details are missing. We may keep the v1 full-body/Jev approach and refine only this stage.
- [ ] **Stop false positives from whole-page classification.** Test a page containing both a real 9401 notice and unrelated notices; test two different 9401 notices at once. Ensure we neither attribute an unrelated cancellation to Premuda nor collapse distinct Premuda sailings into one event. Consider isolating individual notices only if tests reveal this is necessary.
- [ ] **Handle all event types.** The current `Generate eventKey` prototype hardcodes `status = cancelled`. Map Jev's selected route to cancellation, delay, schedule change, resumption, or needs-review; never silently label all events as cancellations.
- [ ] **Preserve sailing specifics.** Record affected date, departure time (if provided), direction, relevant port(s), route number, reason, and exact source quote. Do not assume a whole route is suspended when only one sailing or direction is affected.
- [ ] **Never equate missing notices with confirmed normal service.** Explicitly distinguish `no current notice`, `unknown due to fetch/parsing failure`, and `confirmed resumption`.
- [ ] **Protect the publishing branch from test data.** Add an explicit `isSimulation` column or isolated test workflow; block publication even if a test has been approved. Clear/label old test records as appropriate.
- [ ] **Check approval staleness.** Before publishing, ensure an approval still refers to the latest verified notice and hasn't been superseded by a later update. Set expiry/review rules for old approvals.
- [ ] **Health/error monitoring.** Alert an administrator for failed HTTP requests, empty/malformed extraction, disappearance of expected page headings, or Jev errors; don't treat failures as normal service.
- [ ] **Real-world test set.** Retain historical TP Line cancellation samples (including the April 14, 2026 Wayback HTML example of unrelated routes), plus examples for 9401, delays, changes, resumptions, multiple notices and mixed wording. Document expected vs actual Jev decisions, not just confidence values.
- [ ] **Schedule and costs.** Start with a modest polling cadence (e.g. every 30 minutes), configure `Europe/Zagreb` timezone, and check n8n Cloud execution/AI usage against plan limits.
- [ ] **Release checks.** Run with manual approval for a period; check no duplicate emails, no missed known Premuda notices, no wrong routes, and no public posts from tests.

## Immediate next step — WordPress integration (6 Nov 2026)

- [ ] Create a **draft** WordPress page, slug `stanje-linija`, with explicit unverified/unknown placeholders, official source links and an explanation that absence of notices does **not** certify sailing.
- [ ] Generate a dedicated WordPress Application Password for an appropriately scoped account (do not store credentials in Git).
- [x] Connect the built-in n8n WordPress node and verify **Get Page** works for the draft. Initial 401 `rest_forbidden` was caused by using the wrong WordPress username; corrected successfully.
- [x] Test **Update Page** on the WordPress draft using sample content; n8n successfully updated the page (6 Nov 2026). Keep draft unpublished until safety gates are complete.
- [ ] Keep the WordPress update node disconnected from live approval flow until incident identity, status mapping, test-data block and freshness rules are fixed.
- [ ] Define how the status page represents multiple simultaneous sailings and retains a reliable last-checked/source timestamp without overwriting independent incidents.

## Complete the MVP

- [ ] Add a consistent Croatian approval email: operator, affected sailing, original announcement, source link, detection time and proposed public message.
- [ ] Create `premuda.hr/stanje-linija` (or similar) with source link, verification timestamp, and clear status language.
- [ ] Publish **approved** updates to premuda.hr using WordPress REST API or another authenticated integration.
- [ ] Decide whether Facebook and Instagram launch with MVP or immediately after it; verify Meta permissions and account setup.
- [ ] Prepare a copy-ready Viber Community message pending verification of feasible official automation.
- [ ] Add basic event audit trail: detected / pending / approved / rejected / published / failed / superseded, plus time and destination.

## Open-source readiness (planned)

- [ ] Export a sanitized n8n workflow JSON after the MVP stabilizes; verify no tokens, authorization headers, private email addresses, credential IDs/names, URLs for internal n8n instances or personal data leak. Exports may still contain sensitive configuration even if secrets are omitted.
- [ ] Include import/setup instructions, environment variables/placeholders, WordPress credentials setup, TypeSafe/Jev configuration, Data Table schema and example fixtures.
- [ ] Add license (user choice), contribution guidelines, issue templates and a public-facing privacy/security README before making repo public.
- [ ] Ensure examples use synthetic data or permitted historical public notices; do not distribute private n8n execution logs or approval messages.

## After MVP — improvements and nice-to-haves

- [ ] Add Jadrolinija route 401; test whether its traffic page or RSS includes operational cancellations.
- [ ] Cross-check with HAK where practical, but show conflicts as needs-review rather than auto-deciding.
- [ ] Store raw HTML snapshots and extracted text on content changes so future cancellations can become regression tests.
- [ ] Refine incident-specific deduplication and change detection further if needed; support corrected and withdrawn announcements.
- [ ] Expand Jev test corpus and define acceptance criteria for selective automatic publication based on observed correctness, not confidence alone.
- [ ] Introduce automatic posting only for narrow, clearly verified cases, retaining human fallback and a kill switch.
- [ ] Add branded Instagram image templates and tailored Facebook/Viber copy.
- [ ] Investigate official Viber Community integration and recurring fees; avoid unofficial browser automation for public notifications.
- [ ] Explore TP Line's timetable JSON/GTFS data for scheduled departure context (not as proof of live operating status).
- [ ] Optional subscription/notification channels (email, push, etc.) for people who want alerts.
- [ ] Historical disruption dashboard, reliability metrics, and anonymous monitoring of which source/line produces the most changes.
- [ ] **Nice-to-have — measure TP Line cancellation notice lead time to tune polling frequency:** for each new 9401 cancellation, record when our monitor first detected the notice (`firstDetectedAt`) and the affected sailing's scheduled departure date/time **when explicitly provided**. Calculate observed notice lead time = scheduled departure − first detection; capture TP Line's actual publication timestamp too **only if the source exposes it** (otherwise don't mislabel detection time as posting time). After a useful sample of real notices, review minimum/median lead times and same-day exceptions to decide whether 30-minute polling can safely become 45 or 60 minutes. No new nodes/metrics required for initial launch.
- [ ] How to make sure we did not post the wrong announcement? compare screenshots between IG,FB,website and TP line page?

## Deduplication experiment — Jev semantic comparison (prototype working, incomplete)

Keep the user's chosen full-body HTML extraction, but separate **cheap exact-change detection** from **Jev semantic-change detection**.

1. Store one *monitoring snapshot* per operator + monitored route (new Data Table, distinct from the event/approval log): key `TPLine-9401`, last observed `pageText`, `pageHash`, `lastCheckedAt`. Keep this as *observed data*, never as an assertion that a sailing operates.
2. On each poll compare normalized current `pageHash` against last snapshot. If identical, skip Jev and notification (but update a last-checked timestamp).
3. If hash differs, pass `previousPageText` **and** `currentPageText` to a *second Jev Choice/Route question* explicitly about material changes for route 9401/Premuda only. Choices: `relevant_change`, `no_relevant_change`, `needs_review`. Ignore changes exclusive to routes such as 9604; don't infer confirmed resumption from disappearance of a notice.
4. On `no_relevant_change`, update the observed snapshot, do not create a new approval event. On `relevant_change`, use existing Jev classification and manual approval pathway, retaining the original notice and recording a pending event before notifying. On `needs_review`/low confidence, send to human review and do not publish.
5. Save/track the latest observed snapshot after handling the decision so identical runs don't repeatedly create work; retain alert history separately. Never silently drop a new relevant incident on a transient error.
6. **Adjust the existing prefilter:** if a previous active Premuda notice existed but the current page omits Premuda/9401, still process the change; currently `IF current contains Premuda OR 9401` would otherwise skip it. This is a possible withdrawal/unknown, not automatic resumption.
7. Test before production: first 9401 cancellation, unchanged page, addition of unrelated 9604, changed 9401 sailing/time, two independent 9401 sailings, disappearing notice, unrelated changes, uncertainty/fetch failure.

This is a **partly implemented prototype**: snapshot lookup, initial insert, unchanged check, unrelated-change suppression and snapshot update are tested; a new synthetic 9401 notice was classified relevant and stored as a `TEST-` event. **Repeat-event suppression after the new event insertion has not yet been confirmed, and snapshot advancement after relevant events is not implemented.** It is not a proven solution or incident-level identity. Model decisions can be wrong and 9401 can have multiple sailings: retain manual approval and plan later to model stable per-sailing incident keys plus versions. Jev can choose among options, not produce a trustworthy normalized incident ID by itself.

## Known design risks / decisions to revisit

1. **Whole-page hash duplicates:** unrelated line changes (e.g. 9604) produce a new `eventKey` for the unchanged 9401 notice.
2. **Whole-page AI classification:** one page may contain multiple unrelated or contradictory announcements; a single classification can lose detail.
3. **Web content changes:** generic `body` extraction is less CSS-sensitive but may include navigation, unrelated status text, or unexpected markup. Use health checks and fallback review.
4. **AI confidence ≠ verified accuracy:** playground success is encouraging, but not an operational accuracy measure.
5. **Publishing sensitivity:** a disruption announcement can affect people's travel plans; require evidence, freshness, affected sailing and source attribution.
6. **Approval vs publication:** an approved row does not mean a public post was successfully published; track these statuses separately.

## Next session (13 November 2026)

- [x] `If Row Does Not Exist` blocked a repeat of the same 07.11 `TEST-` event key.
- [x] Two new 08.11 and 09.11 notices were inserted, and the following identical snapshot run produced `unchanged`.
- [x] New `Collect Premuda Events` produced one batch from two 10.11/11.11 notices.
- [x] `Get Stored Premuda Events` read 9 existing records.
- [ ] **Current:** Execute `Find Missing Premuda Events` and confirm `missingCount`/`existingCount`.
- [ ] Insert only missing, re-query to verify all expected keys, and advance snapshot only after full success.
- [ ] Then move to safety, approvals, WordPress and operations per [MVP_PLAN.md](MVP_PLAN.md).

---

*Working backlog: update as real cancellations and website changes expose gaps. Keep MVP deliberately small; improve based on observed failure modes.*

## Decision: Defer separate Error Trigger workflow (13 Nov 2026)

**Later:** Add an n8n `Error Trigger → Gmail Send` workflow (or equivalent native failure alerting) for automatic monitoring and publishing. This was planned as Step 58 but explicitly deferred to avoid overengineering the first end-to-end MVP. For the initial supervised pilot, review failed n8n executions manually and have a clear stop procedure; don't claim unattended reliability without a notification mechanism.
