# Next session — 18 November 2026 (latest checkpoint)

**Read first:** [social-publishing.md](social-publishing.md), [workflow.md](workflow.md), [flow guide](../docs/FLOW_GUIDE.md), [backlog](../BACKLOG.md).

## Goal right now

**Finish a safe end-to-end Facebook + Instagram publishing smoke test on separate TEST accounts**, then build an isolated full monitor test for detection → approval → publishing. User prefers **larger batches**, not one small node-change per message, and wants **no overengineering**.

## Current main monitor (latest user-supplied static export)

- File: `Premuda - Line Status Monitor (5)(1).json` (18 Nov); **40 nodes**, `active:true`, `Schedule Trigger` **every 30 minutes**, no pinData, no disabled nodes. Both Manual/Schedule triggers point to `Get TP line status` (official URL); `Mock HTTP Request` is disconnected.
- Classification: `TypeSafe AI1` outputs `CANCELLATION_ADDED_OR_UPDATED`, `NOTICE_REMOVED`, `NO_RELEVANT_CHANGE`, `NEEDS_REVIEW`. **Keep the exact name `NOTICE_REMOVED`**.
- Existing per-notice `eventKey` deduplication and batch verification through `Safe to Update Snapshot?` already exist; **do not add a second event-dedupe pipeline**.
- `Build WordPress Content` replaces page **1569** from the **current official-page snapshot** when relevant; WP success connects to snapshot update. `NO_RELEVANT_CHANGE` only updates snapshot. Current WP draft/published state needs direct WP verification (not in export).
- `Prepare Approval Candidates` sends only newly stored interruption events through Gmail `Approve Premuda Notice`, `Save Approval Decision` and `Approved for Social?`.
- Social branch: `Build Social Post` creates `eventKey, caption, imageUrl, publishMode:'dry_run'`; `Social Publish Enabled?` **True** connects to **both** `Publish FB Post` and `Create IG Container`; **False** stops. Instagram branch uses `Wait`, `Check IG Container`, `IG Container Ready?`, `Publish IG Post`. All IG HTTP nodes have Bearer credentials in export.
- Safety: all production social nodes still reference **production account IDs**, but normal execution cannot reach them with `dry_run`. **Never run individual POST nodes** as that bypasses this guard. Explicitly change `Wait` to **20 Seconds** before TEST publication (export contains `amount:20` with unspecified unit).

## Meta TEST accounts — verified

| Item | Value / state |
|---|---|
| Correct portfolio | **Island Premuda \| Otok Premuda**, `2132768157493301` (NOT separate `Premuda.hr` portfolio) |
| Facebook TEST Page | **Premuda Monitor TEST**, Page ID `1417921358073660`; `GET /me/accounts?fields=id,name,tasks` shows `MANAGE` and `CREATE_CONTENT` |
| Instagram TEST | **@premuda.monitor.test**, IG ID `17841459939870477`, linked to Facebook TEST Page |
| Apps | FB: `Premuda Line Monitor`; IG: `Premuda Social Publisher` |
| System User | **Premuda n8n TEST**, Employee, ID `61596787807342`; IG TEST Content access, IG app Full access |
| IG TEST credential | `Meta - Premuda Instagram TEST` **verified working**: direct `GET /v27.0/17841459939870477?fields=id,username` returned the expected TEST username |
| FB TEST credential | `Meta - Premuda Facebook TEST` was instructed; **verify present and valid** before any POST; Page access alone is not proof of publish |
| Production IG | `@premuda.hr`, ID `17841480228342502`; must NEVER be used for TEST posts |
| Production FB | `Premuda.hr – Otok Premuda`, Page ID `940640762465985`; must NEVER be used for TEST posts |

**Important troubleshooting history:** Unified Login repeatedly produced a valid-looking IG token with `data: []` or even the production IG ID. Generating token from the correct TEST row and checking browser identity was not sufficient. Explicit **System User** + assigned IG TEST asset fixed the direct read request. No need to repeat Unified Login experiments.

## Next hands-on batch (do not publish until JSON review)

1. In n8n, create **separate `Premuda Social Publisher TEST`** workflow: Manual Trigger -> Edit Fields with clearly fake approved `TPLine-9401-TEST-SOCIAL-001` event -> copy `Build Social Post` -> `Social Publish Enabled?` -> TEST Facebook/Instagram nodes only. **No schedule, WordPress, Data Tables or actual monitor input**.
2. Use **TEST account IDs and matching TEST Bearer credentials in every HTTP Request**. Set TEST-only `Build Social Post` to `publishMode:'live'`; prepend **`🧪 TEST — NIJE STVARNA OBAVIJEST`** to caption. Keep the main monitor unchanged on `dry_run`. Explicit Wait **20 seconds**.
3. Export **TEST workflow JSON and review all endpoints, credentials and connections before execution**. Do not commit raw export to Git.
4. Run smoke test only once, inspect TEST FB and IG results + public TEST feed; no repeated POST after a success.
5. Then create a separate copy of the **full monitor**, with mock source, **separate TEST tables**, no production WP write, schedule disabled and TEST social IDs. Test add/update/no change/removal/reject/approved/pending failure as a batch.

## Risks / remaining work

- Production social posting is **not** end-to-end tested and remains disabled. One image currently points to a Premuda photo instead of a final branded status template.
- `premuda_line_announcements` event-level dedupe does not track whether FB/IG already published. A partial success or manual retry may duplicate one platform's post; use supervised single-shot tests and decide on minimal platform post-status tracking before unattended production publishing.
- Approvals pending after Gmail failure can be stranded because `Prepare Approval Candidates` selects only freshly missing events; monitor failed Executions/pending rows and manually recover if needed.
- Verify source freshness before approval; a notice's removal does **not** prove sailing resumed.
- **Security follow-up:** several Page access tokens were exposed in past chat troubleshooting. Confirm all have been revoked/rotated, and replace any affected FB credentials. Never paste tokens in chat or commit them.
- Current published/draft state of WP page 1569, Meta app/token expiry and exact n8n live/published version are **not independently verified** by JSON.

## Style for continuation

User prefers **consolidated batches of related instructions**, fast practical execution, no extra tables/nodes just in case, clear separation of production and TEST, and **test publishing only to the TEST accounts**. Never ask them to repeat checks already passed.

---

## Historical handoff notes (17 Nov and earlier) — SUPERSEDED by checkpoint above

# Next session — latest n8n checkpoint (export v5)

**Updated:** 17 November 2026  
**Reference:** [current workflow](workflow.md) · [flow diagram](../docs/FLOW_GUIDE.md) · [MVP plan](../MVP_PLAN.md)  
**Status:** User-tested **mock** workflow with Jev routing and WP draft sync; export `active:false`; **Schedule Trigger disconnected**. Do **not** reactivate before fixes below.

## Start here — keep it lean

User has implemented Jev's four classifications and specifically wants to keep `NOTICE_REMOVED`, not rename it. Desired behavior: WP sync for added, modified, or removed 9401 notices; Gmail/social approval for new or modified **cancellation** events only; unrelated routes do not change WP. Mock-based tests were reported passing, including cancellation removal and event deduplication.

Latest provided **`Premuda - Line Status Monitor (5).json`** has **31 total nodes** (30 functional + sticky), no pins, none disabled, `executionOrder:v1`, and exported `active:false`. The manual trigger currently calls `Mock HTTP Request` (`/stanje-linija-default/`), **not the official TP Line source**. Both `Schedule Trigger` and `HTTP Request1` (official source) are disconnected.

**Immediate next changes — combine edits, no node-by-node ping-pong:**

1. **Remove the unsafe edge:** `Safe to Update Snapshot?` True → direct `Update Snapshot`. Keep `Build WordPress Content` → `Update a page` → `Update Snapshot` and `NO_RELEVANT_CHANGE` → `Update Snapshot`. WP must succeed before committing relevant-change snapshot.
2. **WordPress before Gmail:** `Safe to Update Snapshot?` True remains connected to `Build WordPress Content` AND `Prepare Approval Candidates`. With v1 branch execution order, place WP branch **above** Gmail branch on canvas so Gmail's `sendAndWait` can't prevent prompt WP sync. No extra routing node required.
3. **Visible guard failure:** connect `Safe to Update Snapshot?` False to a visible error (or edit/reuse an existing stop node so guard reason is preserved). Current False output stops silently.
4. **Switch test source to official:** connect Manual and Schedule Trigger to `HTTP Request1`, which fetches `https://www.tp-line.hr/hr/stanjelinija`; disconnect `Mock HTTP Request` from the live path. Remove extra empty `{}` in Schedule Trigger interval; retain 30-minute rule. Avoid writing simulated data to public channels. Do not activate until checks.
5. **Email wording:** `Approve Premuda Notice` still says review before posting to premuda.hr; update to approval for **social posts**. `Approved for Social?` True currently stops — FB/IG integration intentionally pending.
6. **Combined final check:** WP page 1569 is still Draft; manual official-source run works; WP success updates snapshot; intentionally failed WP update leaves snapshot old so next poll retries. Check failed runs and outstanding `pending` events before scheduling.

**Known later limitation:** `Prepare Approval Candidates` considers only fresh `missingEvents`. An event may be stored and snapshot advanced after successful WP while Gmail fails, leaving an unresent `pending` row. Address before unattended social publication, not by overengineering the current WP pilot.

**Do not commit the raw n8n JSON** (account and credential metadata). Use [current reference](workflow.md) for exact wiring and [visual guide](../docs/FLOW_GUIDE.md) for actual vs target diagrams.

---

## Historical checkpoint from earlier export (v2) — superseded by the section above


**Updated:** 17 November 2026  
**Overall roadmap:** [../MVP_PLAN.md](../MVP_PLAN.md)  
**Status:** Supervised scheduled **WordPress-draft-only** pilot; latest 30-node export reviewed; full positive real notice path not yet verified.

> **Scope decision (13 Nov 2026):** Avoid further overengineering. Follow the [MVP product principle](../MVP_PLAN.md): focus on safe TP Line 9401 detection → one human approval → WordPress status update. Move complex incident logic, extensive testing/monitoring and new channels to [Later](../BACKLOG.md). Finish M1 with a concise end-to-end persistence check, one practical failure/retry check and simple no-overlap handling. Do not disable essential test/publication/uncertainty safeguards.

## START HERE IN THE NEXT SESSION — 17 NOV 2026

**Goal:** Finish **Premuda Line Monitor** safely and quickly. Do not redesign the workflow. User explicitly requested **combine related steps and avoid overengineering**. No new infrastructure or repeated micro-tests. Latest user-provided source is the 17 Nov 2026 **`Premuda - Line Status Monitor(2).json`** (30 nodes, 1 sticky, no pinData). The raw export **was not committed** to GitHub because it carries credential/webhook/account metadata.

### Where we really are

1. **Supervised pilot:** user-confirmed real **Schedule Trigger** execution ended at `Has Page Changed? → false`. Previously manually refreshed `premuda_line_state` baseline returned `comparison=unchanged`. Thus scheduled normal/no-change branch was demonstrated. The latest export also has Manual Trigger connected to the HTTP Request.
2. **Connected flow in export:** HTTP GET TP Line → HTML `section.content` → existing snapshot → `Compare Snapshots` → IF changed → Jev (`RELEVANT_CHANGE` / `NO_RELEVANT_CHANGE` / `NEEDS_REVIEW`) → per-line Premuda event(s) → dedupe/batch storage verification → guarded snapshot update **and** Gmail approval → Data Table decision update → IF approved → `Build WordPress Content` → `Update a page` (page 1569).
3. **All nodes enabled**, including WordPress writer; no pinned data. Gmail's match filter is `eventKey` **AND** `approvalStatus=pending`, and approval expression is now exact (not surrounded by newlines).
4. **Publishing logic:** not historical DB aggregation, and not WP append. The new builder reads `Compare Snapshots.currentPageText` from the **same execution**, requires exactly **one** newline-delimited relevant 9401/Premuda line equal to the approved event, checks route/operator/interruption/source/datetime/key, escapes HTML and outputs a **full replacement** page with timestamp + official link + disclaimer. Blocks multiple notices and absent/malformed source. Page 1569 was tested to remain **Draft**, and **must remain unpublished** until real 9401 end-to-end approval passes.
5. **Tests verified separately:** synthetic multi-event insert/re-query verification; Gmail Approve → correct Data Table row update; exact approved-status IF and earlier HTML builder; isolated WordPress draft update. **No confirmed positive real 9401 interruption through the latest builder and WP.** Existing official source had no relevant announcement at last successful baseline check.

### Important export-vs-live discrepancy (check first)

- **Latest export top-level `active: false`**, despite user explicitly reporting a **Schedule Trigger** execution. This may reflect export/version/live-state differences; **verify current activation in n8n UI and newest scheduled execution**, don't assert either inactive or active solely from export.
- `Schedule Trigger` interval still contains `[{"field":"minutes","minutesInterval":30},{}]`. Delete trailing **empty `{}`**, leave only 30 minutes, save/republish as necessary. Both triggers are connected.
- User's last request was to **review latest JSON and update all necessary GitHub docs for new chat**. Documentation refreshed; no changes applied to live n8n by the assistant.

### Smallest practical next session

**A. One combined operational check (no extra nodes):** inspect published/active state in n8n and remove blank Schedule Trigger interval. Confirm WordPress page 1569 is **Draft** with original non-test text and no pins. Check failed Executions + outstanding `pending` rows for the pilot.

**B. Continue supervised checks.** If the next run is unchanged → expected stop; if unrelated notices change → Jev `NO_RELEVANT_CHANGE` updates snapshot without approval; if genuine 9401 interruption → inspect Jev result, stored event, Gmail approval and draft WP output. Before clicking Approve, **manually verify the official TP Line page still shows the exact notice**.

**C. On first real relevant event:** verify `Build WordPress Content` actually executes with the captured snapshot after Gmail waits; verify WordPress draft page 1569 updates to official cited content; keep unpublished until human checks it. If a false/uncertain branch or email failure occurs, stop and inspect execution, **do not rerun blindly** because pending row and snapshot may already exist.

**D. On actual positive end-to-end pass:** agree launch wording and publication switch; keep the ongoing manual review of errors until a minimal alert is added or manual operational commitment is explicit. Do not infer restoration from disappearing notices.

### Known limitations worth retaining — but don't overengineer

- **No automatic Gmail recovery**: snapshot can advance in parallel with email send, and `Prepare Approval Candidates` only reads `missingEvents`; a pending event after failed Gmail is not automatically resent. Manual recovery: find failed Execution + pending `eventKey`, re-check live source, re-feed **existing** event into isolated approval branch (as used in previous synthetic tests), then restore original wiring, avoiding duplicates.
- **Freshness:** Gmail instruction says to verify the live notice; builder reads earlier captured scrape and never re-fetches after approval. Delayed approvals can publish stale notices if reviewer overlooks a change.
- **Single notice MVP:** parsing is per newline matching `9401|Premuda`; multiple/multiline/unsupported notices can fail in extraction or WP builder. Unknown-date eventKey (`unknown`) is stored but can't pass builder's dated-key regex. Removal/resumption without explicit official confirmation must not be treated as normal service.
- **Guard:** `Safe to Update Snapshot?` False branch ends silently. Errors from `Stop - Needs Review` etc appear in Executions; no separate notification workflow (explicitly deferred by user).
- **Safety:** WordPress writer node is enabled; page is reportedly Draft from test. **Do not publish the page publicly** until genuine positive real-source path verified. Raw export contains private credential/account metadata: don't commit it.

### Quick links

- [Updated visual diagram](../docs/FLOW_GUIDE.md)
- [Current exact workflow reference](workflow.md)
- [Active launch gates](../MVP_PLAN.md)
- [Concise backlog](../BACKLOG.md)
- [Testing evidence](testing.md)

---

## Historical handoff log (3–17 November 2026)

All the sections below are chronological implementation notes. Many earlier “next step”, pinned fixture, legacy branch and disabled-node statements are now **obsolete**. **Use the current handoff above as the start of a new chat.**

## Latest confirmed results

- Previous snapshot lookup and comparison work: unchanged text skips Jev; unrelated changes are `NO_RELEVANT_CHANGE`; new 9401 cancellation is `RELEVANT_CHANGE`.
- Individual event deduplication **passed**: repeated identical `TEST-TPLine-9401-07.11.2026-876cf02b` was blocked by `If Row Does Not Exist`.
- An existing event was allowed to advance snapshot; second run returned `Has Page Changed? = false`.
- Two new synthetic 08.11/09.11 9401 notices were stored successfully, then snapshot advanced and next identical run skipped.
- The problematic parallel `If Event Already Exists` branch was **disconnected** to avoid check-after-insert behavior.
- New `Collect Premuda Events` Code node correctly grouped two new 10.11/11.11 synthetic notices into **one item containing two events**.
- `Get Stored Premuda Events` (Data Table Get by `operator=TP Line` and `line=9401`, Return All) fetched **9 existing event rows**.
- **Latest confirmed checkpoint (13 November 2026):** The four-event 10–13 Nov TEST mixed batch was correctly deduplicated (3 existing / 1 missing) and the 13 Nov event was inserted as ID 13. Independently read 13 stored rows were pinned, and isolated `Verify Complete Premuda Batch` returned `expectedCount=4`, `verifiedCount=4`, `missingCount=0`, `duplicateCount=0`, `allStored=true`. Full fresh-data end-to-end gate, partial-failure and concurrency tests remain outstanding; snapshot has not been advanced by the new branch.

## Where to continue — next one-node test

1. **Historical tests:** Two 10/11 Nov TEST notices were inserted IDs 10/11 and independently re-read/verified 2/2. The all-existing path previously reached `All Premuda Events Stored?` True. A mocked incomplete batch routed its False branch.
2. **Stale data finding:** A prior `Find Missing Premuda Events` execution consumed outdated 11-row data even though a newer DB read contained ID 12; reloading editor and refreshing stored rows fixed the 10/11/12 Nov all-existing comparison (`existingCount=3, missingCount=0`).
3. **Mixed batch successfully deduplicated:** Pinned HTML included 10/11/12/13 Nov TEST notices. `Collect Premuda Events` reported four event keys; in an existing execution `Find Missing Premuda Events` returned `eventCount=4`, `existingCount=3`, `missingCount=1`. `Insert Missing Premuda Events` output included just the 13 Nov TEST event. A subsequent `Get Stored Premuda Events (Verify)` showed **13 rows** including 10–13 Nov keys stored as IDs 10/11/12/13.
4. **Latest confirmed step (13 Nov 2026):** In the editor, user **pinned 13 DB rows** at `Get Stored Premuda Events (Verify)` and executed only `Verify Complete Premuda Batch`. It returned `expectedCount=4`, `verifiedCount=4`, `missingCount=0`, `duplicateCount=0`, `allStored=true`, no missing or duplicate keys. This checks code logic on a pinned copy of an actual DB read; the historical execution did **not** run the verification code.
5. **Latest confirmed (13 Nov 2026):** `All Premuda Events Stored?` IF ran with the `Verify Complete Premuda Batch` output pinned (`allStored=true`) and sent the item to the **True branch**. Logic test passed; full automatic end-to-end verification still pending.
6. **Confirmed cleanup and failure fixture:** User unpinned both verification nodes and copied saved execution data back into Editor. User removed only TEST event ID 13 from the editable verification output and pinned **12 simulated records** at `Get Stored Premuda Events (Verify)`; real DB still contains 13 records. Synthetic HTML remains pinned.
7. **Confirmed simulated missing-record verification (13 Nov 2026):** `Verify Complete Premuda Batch` ran on 12 pinned DB-like rows and returned `expectedCount=4`, `verifiedCount=3`, `missingCount=1`, `duplicateCount=0`, `allStored=false`, `missingEventKeys=[TEST-TPLine-9401-13.11.2026-761768b8]`. Actual DB still contains ID 13; this tests logic, not a real DB failure.
8. **Confirmed False branch (user report):** With `Verify Complete Premuda Batch` result pinned to `allStored=false`, `All Premuda Events Stored?` yielded **False branch (1 item)**. The routing condition passed; this is not a real database write-failure or full workflow snapshot test.
9. **Next one-node cleanup:** Unpin `Verify Complete Premuda Batch` false result first, without executing anything. Then separately unpin the 12-row simulated `Get Stored Premuda Events (Verify)` output. Keep synthetic HTML fixture pinned for controlled future tests.
10. **Remaining:** Full non-pinned end-to-end gate verification, partial/failure recovery, concurrent uniqueness, snapshot gating and alerts. Do not declare Milestone 1 complete yet.
11. **Effort log:** [../TIME_LOG.md](../TIME_LOG.md) has a 10–20 h retrospective estimate (~15 h midpoint), explicitly not measured. Don't add hours without evidence or session confirmation.

## Do not forget

- Current `Prepare Premuda Event` outputs `TEST-` keys, `approvalStatus=test` and `isSimulation=true`, but `isSimulation` is **not persisted** in the current announcements table. Prefix/status alone are insufficient protection for outward-facing actions.
- Original legacy whole-page hash + Gmail path stays disconnected. WordPress draft exists but no publishing is connected.
- Do not advance saved snapshot after an incomplete batch, or assume disappearance of notices means sailing resumed.
- Before a live run, unpin synthetic HTML, review test table rows, and safely build a fresh live baseline; first snapshot with active alert needs special handling.
- This session should focus on one n8n node at a time.


## Workflow export audit — 13 November 2026

User provided full n8n JSON export (30 nodes). The workflow is **inactive** and `HTML` synthetic notices + manual trigger remain pinned; verification-node pins are absent. Do not commit the raw export (contains personal approval recipient and credential references).

**Connection audit:** The active two-path batch verification is correctly wired through `All Premuda Events Stored?`, but **both IF outputs are disconnected**. `Update Snapshot` is reached only from `TypeSafe AI1` NO_RELEVANT_CHANGE and a legacy orphan `Insert Premuda Event`, not from the new final True gate. First snapshot branch stores baseline and stops even if the first observation contains an active notice. NEEDS_REVIEW is disconnected. No alerts for node failures, partial insert failure or concurrent duplicate writes yet.

**Next priority:** Add an explicit guard against snapshot writes from pinned/simulated TEST events, then connect **only** `All Premuda Events Stored?` True to a guarded snapshot-update path; leave False disconnected from all writes. Do not run workflow with synthetic pinned HTML on any snapshot-writing path. Then test the new full path, first-poll behavior, failures and concurrency. Continue using one controlled test at a time but group mechanical actions when safe. The user has already unpinned the 12-record verifier fixture and the `Verify Complete Premuda Batch` false result.

## New nodes added (user confirmation, 13 Nov 2026)

The user reports creating `Snapshot Update Guard` (Code, Run Once for All Items) connected from True output of `All Premuda Events Stored?`, and `Safe to Update Snapshot?` (IF, Boolean `$json.allowSnapshotUpdate` is true) connected after the guard. Both outputs of the new IF remain disconnected for now. This is not yet confirmed by a new export or a test.

**Immediate next step:** Pin the four synthetic TEST events at `Collect Premuda Events`, pin a successful `allStored=true` True output at `All Premuda Events Stored?` (expectedCount=4, verifiedCount=4), and execute only `Snapshot Update Guard`. Expected `allowSnapshotUpdate=false`, `guardReason=test_or_invalid_events`. Stop if upstream execution is requested; do not execute Insert/Update Snapshot. Afterward test `Safe to Update Snapshot?` False branch separately, unpin fixtures, and harden the unrelated-content `NO_RELEVANT_CHANGE` snapshot write path before any live execution.

## Guard verified; next wiring (13 Nov 2026)

The user reported `Snapshot Update Guard` output `allowSnapshotUpdate=false`, `guardReason=test_or_invalid_events` on four synthetic TEST events, and `Safe to Update Snapshot?` routed the item to its **False** branch. This confirms test-data rejection in the new guard and IF; full production path not yet tested.

**Next user action (not yet completed):** In n8n Editor, while `Insert row1`, `Insert Missing Premuda Events`, `Update Snapshot` remain disabled, connect `Safe to Update Snapshot?` True → `Update Snapshot`, disconnect `TypeSafe AI1` NO_RELEVANT_CHANGE → `Update Snapshot`, and disconnect old orphan `Insert Premuda Event` → `Update Snapshot`. False output remains disconnected. Then inspect wiring. Do not enable writes, unpin synthetic HTML or run workflow yet. Later handle first snapshot and separately guarded unrelated-change snapshot path.

## Step 37 done; Step 38 pending (13 November 2026)

User reports completing the three snapshot wiring changes: `Safe to Update Snapshot?` TRUE → `Update Snapshot`; removed `TypeSafe AI1` NO_RELEVANT_CHANGE → `Update Snapshot`; removed legacy `Insert Premuda Event` → `Update Snapshot`. Not yet verified by fresh JSON export. `Insert row1`, `Insert Missing Premuda Events`, and `Update Snapshot` are still expected disabled, synthetic `HTML` pinned.

**Current user action:** Replace the dangerous unconditional `Is First Snapshot?` TRUE → `Insert row1` link with a temporary Code node `First Snapshot Requires Review` that checks the comparison then throws a clear error, leaving baseline unsaved. This temporary fail-safe (requested but not yet reported complete) prevents silently absorbing an active first-poll cancellation; it does not implement finished startup logic. Keep writes disabled and do not run workflow yet. After this, design first-observation behavior and separately handle NO_RELEVANT_CHANGE updates before live use.

## First snapshot guard done; explicit failure nodes next (13 Nov 2026)

User confirmed completing Step 38: disconnected `Is First Snapshot?` TRUE → `Insert row1` and connected TRUE to a `First Snapshot Requires Review` Code node that validates the first snapshot case and throws a manual review error. This is user-reported only; no new JSON export yet. Writes remain expected disabled and synthetic HTML pinned.

**Step 39 user-confirmed complete:** User says both `Stop - Incomplete Batch` (on final batch-verified IF False) and `Stop - Needs Review` (on TypeSafe AI1 NEEDS_REVIEW) are connected as requested. This has **not been validated from a new export**. Errors are visible in n8n history but don't automatically send alerts. Low-confidence AI output still needs explicit handling.

**Next Step 40:** Ask user to upload latest sanitized n8n JSON workflow export, then audit the complete updated wiring, disabled write nodes (`Insert row1`, `Insert Missing Premuda Events`, `Update Snapshot`), pinned synthetic `HTML`, first snapshot safety, and alternate snapshot update routes before any write-node re-enable. Keep external publishing disconnected.

## Updated JSON export reviewed (13 November 2026)

New export confirms **35 nodes**, workflow **inactive**, pinned manual trigger and synthetic `HTML` fixture only. Database writes `Insert row1`, `Insert Missing Premuda Events` and `Update Snapshot` all disabled. All three requested safety/error-handling nodes are wired as designed: first snapshot → `First Snapshot Requires Review`; `TypeSafe AI1` NEEDS_REVIEW → `Stop - Needs Review`; incomplete batch → `Stop - Incomplete Batch`. Final True → `Snapshot Update Guard` → `Safe to Update Snapshot?` True → `Update Snapshot`; no bypassing inbound snapshot connections. The NO_RELEVANT_CHANGE output intentionally stops without snapshot update. Legacy Gmail/WordPress path is disconnected.

**Current blockers:** `Prepare Premuda Event` always generates `TEST-`, `approvalStatus=test`, `isSimulation=true`, so no live batch can pass snapshot guard; first snapshot always throws (no initialization); NO_RELEVANT_CHANGE remains disconnected; low-confidence AI route safety not explicitly configured; no error notifications, concurrency guarantees, scheduler, live data or connected publication. Prevent advancing snapshots on parsed `needs_review` statuses before live mode.

**Next recommendation:** Add operator error alerts for first-snapshot, needs-review and batch failure; then implement controlled live-mode initialization and independent guarded handling of NO_RELEVANT_CHANGE. Keep all write nodes disabled and `HTML` pinned until a new safe test plan is agreed. Don't treat this as full Milestone 1 completion.

## M1 batch persistence smoke test passed (user report, 13 Nov 2026)

User reran the full manually triggered test with `Insert Missing Premuda Events` enabled, synthetic HTML pinned and five notices (10–14 Nov). They confirmed the expected outputs: one missing 14 Nov TEST event inserted, fresh database verification `expectedCount=5`/`verifiedCount=5`/`allStored=true`, snapshot guard `allowSnapshotUpdate=false` and final IF False. Earlier run with the insert node disabled failed safely (`expected=5, verified=4, missing=1`); enabling the node and rerunning recovered. This tests retry after disabled node, **not** a real DB outage.

**Lean MVP scope:** Stop extending batch persistence. Next conduct a *read-only live-source shadow run* to verify the actual HTML/Jev path: disable `Insert Missing Premuda Events` again and keep `Update Snapshot` and `Insert row1` disabled; verify legacy Gmail/WordPress path remains disconnected, then unpin `HTML`, save and execute manual workflow. It may route to existing Stop/manual-review nodes; that's acceptable. Capture output from `HTML`, `Compare Snapshots` and `TypeSafe AI1` without running write steps. Do not enable scheduling/public publishing yet. Afterwards implement the simplest safe live approval → WordPress path and verify live snapshot advancement in a controlled test.

## First live-source shadow run: baseline cleanup required (13 Nov 2026)

User's real-source shadow execution reached `TypeSafe AI1` and returned `NEEDS_REVIEW` at confidence 0.79. Their supplied payload shows the *current* official-page HTML extraction (13 Nov) with unrelated 9604/9808/9406 notices, no 9401/Premuda notice, and `previousPageText` consisting of our synthetic 6–9 Nov 9401 cancellations. Jev correctly did not treat disappearance as proven resumption. `Stop - Needs Review` threw; no snapshot update.

**Immediate next step (not yet confirmed):** One-off manual correction of the known synthetic snapshot, in the existing `premuda_line_state` row `lineKey=TPLine-9401`: `pageText` = complete live `Compare Snapshots.currentPageText`, `pageHash=7568662`, `lastCheckedAt=2026-11-13T18:27:07.963Z`. Do not modify announcement table. With DB write nodes disabled, `HTML` unpinned, Gmail/WordPress disconnected and workflow inactive, run once manually. Expected unchanged if official source unchanged; changed source needs evaluation. Do not infer service resumed or currently operating solely from absent notices. Lean MVP: no new nodes needed.

## Snapshot text encoding mismatch observed (13 Nov 2026)

After manually replacing the synthetic saved baseline with live TP Line text, the next Compare Snapshots output still read `comparison=changed`, despite `pageHash=7568662`. The user's JSON output demonstrates `currentPageText` contains actual newlines (represented as `\\n` in JSON), while `previousPageText` contains *literal backslash-n strings* (represented as `\\\\n`), because the JSON-escaped form was pasted into `premuda_line_state.pageText`. The comparison uses normalized text, not the manually saved hash, so it correctly sees a difference.

**Current user action:** Copy actual multiline `pageText` value directly from the live `HTML` node's Table/Schema view (rather than escaped JSON) and replace only the existing `premuda_line_state` row's `pageText`. Leave `pageHash=7568662` if the live content has not changed; with write nodes disabled, manual rerun should give `comparison=unchanged`. If the actual source changes and hash differs, inspect the new content before further action. No new workflow nodes/code needed. Not yet confirmed by user.

## Follow-up: manual baseline edit still produced escaped newlines (13 Nov 2026)

After the user tried copying the live HTML `pageText` into the Data Table a second time, `Compare Snapshots` still returned `changed` with unchanged `pageHash=7568662`. The `previousPageText` in its output *still contains literal backslash-n characters* whereas `currentPageText` has real newline characters. **Do not ask user to repeat manual multiline Data Table edit.**

**Current minimal user step (not yet confirmed):** In existing `Compare Snapshots` Code node, replace `const previousText = previous.pageText ?? null;` with `const previousText = previous.pageText?.replaceAll('\\\\n', '\\n') ?? null;` (meaning JS source that converts literal backslash-n to actual newline; check Markdown display/escaping when giving code). This is a narrow backward-compatibility workaround for the malformed baseline; no new nodes, no writes. Re-run the manual workflow with all DB writers disabled; expect `comparison=unchanged` if TP Line page content remains same. When controlled live snapshot write is later enabled, proper `currentPageText` will overwrite the malformed stored text. Manual confirmation still pending.

## Live baseline comparison passed; Gmail approval next (13 Nov 2026)

User applied a backward-compatible escaped-newline conversion to existing `Compare Snapshots` node and reran the live-source workflow. The user supplied output confirms `comparison=unchanged`, matching current/previous live TP Line text and `pageHash=7568662`; no new notices were processed because page text was unchanged. This validates the **unchanged-path live-source smoke test only**, not live event persistence, no-notice semantics, or a claim that route 9401 is sailing. Note: `premuda_line_state.pageText` may still hold literal backslash-n characters from manual test baselining; the normalization shim is a compatibility workaround. Current live HTML extraction displays unrelated lines 9604, 9808, 9406, but no 9401 notice in the observation.

**Next lean MVP Step 44 (requested, not yet confirmed):** Duplicate the previously tested, disconnected n8n `Send message and wait for response` Gmail node and rename the copy `Approve Premuda Notice`. Leave the duplicate disconnected and do not execute/send yet. Then wire verified new *eligible* live events to approval, preventing repeated emails or uncertain/test items and updating the old hardcoded `Generate eventKey` reference before sending any mail. Original legacy approval/WordPress branch must remain disconnected, and publication remains disabled. Avoid adding unnecessary new infrastructure.

## Gmail approval node duplicated — configuration next (user confirmed, 13 Nov 2026)

User confirms completing Step 44: duplicated the old, disconnected `Send message and wait for response` Gmail approval node and renamed it `Approve Premuda Notice`. This is user-reported and not yet verified via new export. The copy should remain disconnected and unexecuted. **Step 45 requested, not yet confirmed:** Retain existing recipient and approve/reject options; replace old [TEST] subject with `[PREMUDA] TP Line 9401 — odobrenje objave` and set Croatian approval message using current input `$json.operator`, `$json.line`, `$json.status`, `$json.announcementText`, `$json.sourceUrl`, and `$json.eventKey`, asking human to check relevance, sailing specifics and freshness. Then wire only to newly inserted, verified *live* events through an explicit guard for simulated/uncertain notices. Avoid sending anything until live-data gates and update of legacy `Generate eventKey` references are resolved. Existing `HTML` is unpinned after live smoke test; write/publication nodes stay disabled/disconnected while approval is designed.

## Gmail message configured; candidate selection pending (13 Nov 2026)

User confirmed Step 45: cloned Gmail approval node `Approve Premuda Notice` is configured with Croatian subject `[PREMUDA] TP Line 9401 — odobrenje objave` and message referencing `$json.operator`, `$json.line`, `$json.status`, `$json.announcementText`, `$json.sourceUrl`, `$json.eventKey`. This is user-reported, not independently re-exported. Gmail node is still disconnected.

**Step 46 requested (not yet confirmed):** Add one Code node `Prepare Approval Candidates` in Run Once for All Items mode, branching from `Safe to Update Snapshot?` TRUE (retain existing TRUE → disabled `Update Snapshot`). It validates `allStored === true` and `allowSnapshotUpdate === true`, takes only `$('Find Missing Premuda Events').first().json.missingEvents`, checks keys exist in `verification.eventKeys`, and rejects `isSimulation !== false`, `approvalStatus !== 'pending'`, `status === 'needs_review'` or TEST-prefixed keys; returns each eligible new event as an item, or zero items if no new events. This ensures approval attempts only for verified newly processed live events, not all existing DB rows. Keep new node disconnected from Gmail and do not execute while the code still produces TEST events. Avoid claiming complete duplicate-email protection: interrupted n8n executions/approval send failures need a modest recovery/lease strategy before live sending. Next: plan controlled, explicit live-event mode and test non-simulation gate safely, then connect Gmail approval/status persistence.

## Approval candidate node confirmed; explicit test/live toggle next (13 November 2026)

User reported completing Step 46: added and wired `Prepare Approval Candidates` as a Code node from the TRUE output of `Safe to Update Snapshot?`, leaving the existing TRUE → disabled `Update Snapshot` connection, and has **not connected it to Gmail**. Node not yet verified by export/test. This selector accepts only new `Find Missing Premuda Events.missingEvents` after verified batch, and rejects TEST/uncertain/non-pending events. The workflow is still inactive, `HTML` unpinned, and snapshot writers expected disabled; exact current node states not independently reverified.

**Step 47 requested (not yet confirmed):** In existing `Prepare Premuda Event` JavaScript add `const IS_SIMULATION = true; // Keep true until live launch`, and replace the hardcoded TEST fields in the `newNotices.map(...)` return object with:

```js
eventKey: `${IS_SIMULATION ? 'TEST-' : ''}${lineKey}-${date}-${hashText(notice)}`,
approvalStatus: IS_SIMULATION ? 'test' : 'pending',
isSimulation: IS_SIMULATION
```

Keep `IS_SIMULATION=true`, Gmail disconnected, and snapshot writes disabled. Purpose is to prepare explicit live mode without activating it; before switching to false, confirm `HTML` genuinely unpinned, live source matches expected structure, persisted test data cannot escape to public actions, and unknown/needs_review status is blocked *at the snapshot guard as well as email candidate selection*. Next Step 48: update existing `Snapshot Update Guard` to require a known actionable status and pending approval, fail closed on uncertain status; no new nodes. Then prepare a safe one-off live notice test with no emails or publishing until correct.

## Simulation toggle done; stricter batch guard next (13 Nov 2026)

User confirmed Step 47: existing `Prepare Premuda Event` was edited to use explicit `const IS_SIMULATION = true` and conditional `TEST-` key, `approvalStatus`, and `isSimulation` fields. This is user-reported and has not been checked in a new export. **Keep flag true.** Gmail remains disconnected and snapshot writes disabled.

**Step 48 asked, not yet confirmed:** Replace only the `const safeEvents =` block inside existing `Snapshot Update Guard`. New checks: `events.length > 0`, match batch key count, and for every event require `isSimulation === false`, `approvalStatus === 'pending'`, `status === 'interrupted'`, a string eventKey without `TEST-`, and membership in `eventKeys`. Other statuses remain manual review for the lean MVP. Leave rest of guard unchanged; `Safe to Update Snapshot?` False still unconnected. Don't run full workflow yet, don't toggle live mode, don't send approvals or enable snapshot/publication writes. After confirmation, verify isolated TEST rejection safely, then decide on a minimal controlled live test and candidate-to-Gmail connection.

## Step 48 confirmed; Step 49 Gmail connection requested (13 November 2026)

**User confirmed Step 48**: `Snapshot Update Guard` now applies stricter `safeEvents` checks (nonempty batch, matched keys, `isSimulation === false`, `approvalStatus === 'pending'`, `status === 'interrupted'`, eventKey non-TEST and included in batch). This is user-reported and not yet independently tested after modification. `IS_SIMULATION` remains TRUE in `Prepare Premuda Event`.

**Step 49 requested but not yet confirmed:** Wire `Prepare Approval Candidates` → cloned `Approve Premuda Notice` (Gmail Send and Wait) and **disable Gmail node** while developing. Leave Gmail output disconnected from old `Update row(s)`: that node's `eventKey` points to legacy `$('Generate eventKey').first().json.eventKey`, not the current per-event candidate. Workflow inactive, `Update Snapshot` disabled, and live mode not enabled. Do not run emails or WordPress yet.

**Before activating Gmail:** Establish minimal approval state and retry behavior, especially if a newly inserted `pending` event is stored but the Gmail send fails; selecting only current-run `missingEvents` will not pick it up on retry. Ensure approved/rejected updates target the correct eventKey and only approved, fresh, non-simulated notices publish. Recheck new connections/disabled states through latest export before live run. Keep scope lean, no additional systems unless necessary.

## Step 49 confirmed; approval decision persistence next (13 Nov 2026)

User confirmed Step 49: connected `Prepare Approval Candidates` to cloned `Approve Premuda Notice` Gmail Send-and-Wait node, disabled the cloned Gmail node, and left its output disconnected. This is user-reported; no updated export or live send. `Prepare Premuda Event.IS_SIMULATION` remains true, `Update Snapshot` disabled, WordPress disconnected.

**Step 50 requested (not yet confirmed):** Reuse old `Update row(s)` Data Table node rather than add a new one. Disconnect old `Send message and wait for response` → `Update row(s)` and `Update row(s)` → `Get a page`; rename to `Save Approval Decision`; connect new `Approve Premuda Notice` → `Save Approval Decision`; retain `premuda_line_announcements` Update operation. Change eventKey match filter to expression `{{ $('Prepare Approval Candidates').item.json.eventKey }}` (linked item, **not** `.first()` and not legacy `Generate eventKey`). Map `approvalStatus` to `approved` when `$json.data?.approved === true`, `rejected` when exactly false, otherwise `needs_review`. Keep both new Gmail and Save Approval Decision disabled, leave WordPress disconnected, IS_SIMULATION true; do not send or write yet. After confirmation test paired-item eventKey matching and status mapping in an isolated scenario before enabling DB update. Design a *minimal* retry for stored pending events whose approval email fails; `missingEvents` alone won't be resent on the next poll.

## Step 50 confirmed; one pre-send wiring audit next (13 Nov 2026)

User confirms Step 50 done: reused the old `Update row(s)` as `Save Approval Decision`, disconnected the former legacy Gmail/WordPress links, connected new `Approve Premuda Notice` → `Save Approval Decision`, configured `eventKey` match from `$('Prepare Approval Candidates').item.json.eventKey`, and mapped `$json.data?.approved` to approved/rejected/needs_review. This is user-reported; not independently validated by a fresh export. Both Gmail and Save Approval Decision are intended disabled, WordPress disconnected, `IS_SIMULATION=true`, `Update Snapshot` disabled.

**Next lean Step 51:** Request *one fresh n8n workflow JSON export* to inspect new approval chain wiring, expressions, and disabled states before any email or approval DB write is enabled. Do not commit raw export: it contains personal recipient and credential metadata. Keep workflow inactive and publication disconnected. After audit, run a tightly scoped test of approval candidate → Gmail decision → correct event row using test-only input and a deliberate approval, ensuring no real public post and no repeated notification on rerun. Avoid more generic infrastructure. **Open MVP gap:** if an event is persisted as pending but email send fails, current `missingEvents` selector may not retry it; use a minimal pending/unsent state mechanism before live operation, without building a complex queue.

## Step 51 approval-chain export audit (13 Nov 2026)

**Fresh uploaded n8n export inspected, 37 nodes, `active=false`.** Pinned data: manual trigger only; `HTML` is unpinned. `Prepare Premuda Event` retains `const IS_SIMULATION=true`. `Insert Missing Premuda Events`, `Insert row1`, `Update Snapshot`, and the new Gmail `Approve Premuda Notice` are disabled. `Prepare Approval Candidates` is correctly wired from `Safe to Update Snapshot?` TRUE, then `Approve Premuda Notice` → `Save Approval Decision`; the old Gmail output is disconnected and WordPress nodes still have no reachable inbound connection from the active root. The approval update matches eventKey using `$('Prepare Approval Candidates').item.json.eventKey` (not the legacy event-key node), and maps Gmail response approved true/false/otherwise to approved/rejected/needs_review. The linked-item matching remains **untested** after a Gmail send-and-wait response.

**IMMEDIATE SAFETY ISSUE:** `Save Approval Decision` is **enabled** in this export (`disabled` absent), despite the preceding `Approve Premuda Notice` being disabled. A disabled node may pass input through to its successor; an unreturned approval has no `$json.data.approved` and would therefore write `needs_review` to a matched event. **Next user action: disable `Save Approval Decision` immediately; keep it and Gmail disabled until deliberate test. Do not run the workflow in any live-mode configuration before this fix.**

**Additional pre-live checks:** Old and new Gmail `Send and Wait` nodes carry the **same exported `webhookId`**; remove unused legacy Gmail or re-create the clone with its own resume identifier before accepting approval callbacks. The TRUE output of `Safe to Update Snapshot?` fans out simultaneously to disabled `Update Snapshot` and `Prepare Approval Candidates`; when live, snapshot could advance before an email is sent, and selecting only `missingEvents` will not retry stored pending records. Solve with a *minimal* persisted notification/approval state before enabling both actions. Do not add a large queue/incident engine. New Gmail and WordPress actions have not been tested from current new branch.

**MVP focus:** Fix enabled decision update; then handle duplicate callback ID and one controlled approval reply-to-event match (no WordPress). Only after validation add the smallest retry-safe approval notification state. Keep `IS_SIMULATION=true`, workflow inactive, and all public publishing disconnected.

## Step 51 disabled approval writer confirmed; legacy Gmail cleanup next (13 Nov 2026)

User confirms Step 51: disabled the `Save Approval Decision` Data Table update node in n8n, correcting the unsafe state observed in the 37-node workflow export (in that export the cloned Gmail `Approve Premuda Notice` was disabled but the connected decision writer was enabled). This state is user-reported and has not been re-exported.

**Step 52 requested, not yet confirmed:** Delete only the old *disconnected* Gmail Send-and-Wait node named `Send message and wait for response`. Keep cloned `Approve Premuda Notice` and linked `Save Approval Decision`, both disabled. The previous export showed the old and new Gmail nodes have the same `webhookId`, so removing the obsolete node avoids an unnecessary possible callback collision (not a proven failure). Workflow remains inactive; `IS_SIMULATION=true`; `Insert row1`, `Insert Missing Premuda Events`, and `Update Snapshot` remain expected disabled, no WordPress connected to active path. Do not execute yet. After user confirms removal, proceed to a limited and deliberate approval reply-to-eventKey test without public posting; first check how send-and-wait resumes and what item linkage is preserved. Continue lean MVP scope.

## Step 52 legacy Gmail deleted; isolated Gmail approval test next (13 November 2026)

User confirmed deleting the unused legacy `Send message and wait for response` Gmail node after it was found to share the cloned Gmail node's webhookId. The old WordPress nodes remain disconnected. Both new `Approve Premuda Notice` and `Save Approval Decision` are expected disabled, `IS_SIMULATION=true`, main workflow inactive. This is user-reported, not a new export verification.

**Step 53 (requested, not yet done):** Controlled **Gmail-only test** with no database writes: keep `Save Approval Decision` disabled. Temporarily detach `Prepare Approval Candidates` → `Approve Premuda Notice` and `Manual Trigger` → `HTTP Request`; temporarily connect `Manual Trigger` → `Approve Premuda Notice`. Temporarily set Gmail subject `[TEST] Premuda — provjera odobravanja`, body `Ovo je isključivo test odobravanja. Neće se objaviti nikakva obavijest. Klikni Odbij za provjeru odgovora.`; enable only this Gmail node, save, manually execute **once**, click Reject/Odbij in received email. Collect approval output (especially `$json.data.approved`) to verify resume response. Do NOT enable `Save Approval Decision`, run the production graph, send public posts, or repeat the test. After inspecting the output, **restore the temporary wiring and original Croatian dynamic subject/message**, disable Gmail again, and then test the linked eventKey decision mapping in a controlled next step. This is a temporary isolated test; do not leave the manual trigger wired to Gmail for later operational use. Keep lean MVP scope.

## Step 53 Gmail Reject callback verified; restore temp wiring (13 Nov 2026)

User executed the isolated Gmail send-and-wait test and provided the node output:

```json
{"data":{"approved":false,"respondedAt":"2026-11-13T19:07:48.231Z"}}
```

This **confirms rejection response/resumption**, not event-to-row matching or database update. `Save Approval Decision` was intended disabled; the isolated test was disconnected from WordPress. We have NOT tested approval callback mapped to an actual `Prepare Approval Candidates` item yet.

**Step 54 next (not yet confirmed):** Restore the temporary wiring from Step 53: remove `Manual Trigger` → `Approve Premuda Notice`; reconnect `Manual Trigger` → `HTTP Request`; reconnect `Prepare Approval Candidates` → `Approve Premuda Notice`. Restore configured dynamic `[PREMUDA] TP Line 9401 — odobrenje objave` subject and Croatian event-specific body. Disable Gmail again and keep `Save Approval Decision` disabled, `IS_SIMULATION=true`, `Update Snapshot` disabled, workflow inactive and WordPress disconnected. Save but do not execute. Then safely test whether the Gmail response maintains paired-item ancestry for `$('Prepare Approval Candidates').item.json.eventKey` before enabling any database update. Avoid building more infrastructure; still need minimal pending-approval retry semantics before live launch.

## Step 54 restored; safe paired-item approval test prepared (13 Nov 2026)

User confirms completion of Step 54: restored normal `Manual Trigger`→`HTTP Request` and `Prepare Approval Candidates`→`Approve Premuda Notice` links, removed temporary `Manual Trigger`→Gmail connection, restored Croatian dynamic Gmail subject/message, disabled `Approve Premuda Notice` again. `Save Approval Decision` remains disabled, `IS_SIMULATION=true`, WordPress disconnected, `Update Snapshot` disabled. User-reported, not re-exported. Isolated Reject Gmail test from Step 53 already returned `data.approved=false`.

**Step 55 (requested, not yet confirmed):** To verify per-item matching safely, manually set/pin a *single* synthetic output item at `Prepare Approval Candidates` with `eventKey='TEST-APPROVAL-MAPPING-001'`, operator TP Line, line 9401, status interrupted, `announcementText='TEST — Provjera povezivanja odobrenja. Nije stvarna obavijest.'`, official source URL, `approvalStatus='test'`, `isSimulation=true`. **Pin output; do not run or enable anything yet.** The mocked/pinned output deliberately bypasses the production candidate validation for this isolated test only: it must be **unpinned immediately after** verifying a test rejection. `Approve Premuda Notice`, `Save Approval Decision`, `Update Snapshot` stay disabled. In the subsequent step temporarily set Gmail subject to [TEST], enable only Gmail for one isolated send, reject response, and inspect expression `$('Prepare Approval Candidates').item.json.eventKey` in `Save Approval Decision` without executing DB writes. Any `.item` link failure will require a minimal safe fix before real approvals. No new nodes. Keep lean MVP scope and don't confuse mock approval data with live notices.

## User direction: defer isolated tests; finish end-to-end wiring (13 Nov 2026)

User requests **stop incremental mock tests and wire end-to-end now**; deferred Step 55 paired-item test to be absorbed into a later *single controlled full-flow dry run*. Keep scope lean, but maintain publication safety. Last verified export: `Approve Premuda Notice` and `Save Approval Decision` intended disabled after user changes, Gmail old node removed, `IS_SIMULATION=true`, snapshot writers disabled, WordPress update node enabled but unreachable. Step55 mock pin was requested, not confirmed — check and unpin any mock on `Prepare Approval Candidates` before actual execution.

**Next Step 56 (construction, no execution):** FIRST disable existing WordPress `Update a page` (page ID 1569). Disconnect legacy unused `Get a page` → `Update a page`. After `Save Approval Decision`, add an IF `Approved for WordPress?` with AND conditions on updated DB row: `approvalStatus=approved`, `operator=TP Line`, `line=9401`, `status=interrupted`, and `eventKey` starts with `TPLine-9401-` (reject TEST keys). False goes nowhere. On True create a Code node `Build WordPress Content` with escaped notice text, official link and explanatory caveat, output `content`; connect it to WordPress `Update a page` and set its Content field to `{{ $json.content }}`. Leave WordPress update disabled, Gmail and Save Approval Decision disabled, workflow inactive, `IS_SIMULATION=true`. Initial prototype overwrites the page with the latest approved notice; this is not yet a safe public multiple-notice status page. Next: finish minimal state/retry and controlled full vertical slice run before enabling anything.

## Step 56 WordPress branch confirmed; Step 57 schedule wiring (13 Nov 2026)

User confirms Step 56 complete: old `Get a page`→`Update a page` disconnected; existing WP `Update a page` disabled, Code `Build WordPress Content` on TRUE output of new `Approved for WordPress?` after `Save Approval Decision`; WordPress page ID 1569, content expression `{{ $json.content }}`. The Code node validates approved/TP Line/9401/interrupted/non-TEST/exact source URL/nonempty text and HTML-escapes it. This is **user-reported and not verified via new export**. The new branch renders only one approved notice at a time and would replace prior page content—don't go public with multiple outstanding notices unhandled. Gmail, decision DB writes, snapshot update, WordPress publishing remain disabled; `IS_SIMULATION=true`; workflow inactive.

**Next Step 57:** Add n8n Schedule Trigger feeding the same existing `HTTP Request` as the manual trigger. Set every 30 minutes, timezone Europe/Zagreb (workflow settings), then keep workflow *inactive* and don't run it. This completes recurring polling wiring without enabling notifications/public updates. Afterwards add only one basic Error Trigger → email workflow and plan single consolidated test to cover Gmail event linkage and publication. Open issue before live: `Safe to Update Snapshot?` fans out to snapshot update and new-event-only approval branch; if sending Gmail fails after storing the event, the snapshot could advance and no future `missingEvents` item would retry that pending approval. Need explicit manual recovery or minimal persistent notification status; no elaborate queue.

## Step 57 scheduler done; Step 58 error-alert workflow next (13 November 2026)

User reports completing Step 57: a `Schedule Trigger` was added to the existing main workflow, connected to `HTTP Request` alongside manual trigger, set to **every 30 minutes**, and workflow timezone set to **Europe/Zagreb**. Main workflow remains inactive. This is user-reported; no fresh export yet. Approval Gmail, Save Approval Decision, Update Snapshot and WordPress publishing remain expected disabled, and `IS_SIMULATION=true`.

**Step 58 currently requested:** Create new n8n workflow `Premuda - Error Alerts` with `Error Trigger` → Gmail **Message / Send** to existing recipient and credentials. Subject `[PREMUDA] Line Monitor — workflow error`, body includes `$json.workflow?.name`, `$json.execution?.lastNodeExecuted`, `$json.execution?.error?.message ?? $json.trigger?.error?.message`, and `$json.execution?.url`. Save, return to main workflow Settings → Error workflow and select it, then save. According to n8n official docs, Error Trigger does not fire on manually executed workflows; do not incorrectly claim manual test verified it. Keep main workflow inactive, IS_SIMULATION=true and all send/DB update/WordPress nodes disabled. No execution yet.

**Next after confirmation:** Minimal pending-email retry semantics; current `Find Missing Premuda Events.missingEvents` list excludes events already stored pending approval if a previous email send fails. Do not run live without an alert/manual recovery strategy and verifying the approved-row output and eventKey mapping in a controlled single end-to-end test. Public publication disabled until safety checks confirmed. Follow lean MVP scope.

## Decision: Defer separate Error Trigger workflow (13 Nov 2026)

User explicitly asked whether the proposed `Premuda - Error Alerts` Error Trigger workflow is really needed for a basic MVP. Decision: **skip Step 58**; put automatic error emails in Later and inspect n8n Executions manually during a supervised pilot. The user has **not** reported creating an error workflow. Do not ask them to do so now. Continue immediately with completing and verifying the end-to-end path from source → persisted new event → email approval/rejection → correctly matched decision DB update → gated WordPress draft page, without enabling live public publication. Minimum safety gates (real vs test, approval, fresh source, no misleading service status) remain required; avoid unrelated infrastructure. Workflow still expected inactive and relevant sending/writing nodes disabled pending controlled test.

## Latest JSON cleanup recommendation — 8 safe deletions (13 Nov 2026)

User asked for audit of latest uploaded `Premuda - Line Status Monitor (3).json` before deleting unnecessary nodes. **Export has 39 nodes, active=false, Europe/Zagreb schedule every 30 min, manual trigger only pinned.** Code/config dependency and graph audit shows **exactly 8 clearly orphaned legacy nodes** can be removed: `TypeSafe AI` (not `TypeSafe AI1`), `Generate eventKey`, `IF — Relevant to Premuda?`, `If row does not exist`, `Insert Premuda Event`, `If Event Already Exists`, `Get a page`, `Insert row1`. None is reachable from Manual/Schedule Trigger, nor referenced by other nodes. 31 nodes remain if deleted. **Recommendation given to user; no confirmation of actual deletion yet.**

**Critical observation:** `Update a page` is enabled in export. Disable it now while test-only. WordPress node Content serializes as literal `{{ $json.content }}` (no `=` expression marker): confirm Expression mode / `={{ $json.content }}`. `Build WordPress Content` exports no explicit Code mode, but code uses `$json` and returns one object, so confirm Run Once for Each Item. Other required snapshot guards and Stop nodes should remain. No more deletion beyond these eight without redesign. `NO_RELEVANT_CHANGE` has no output connection, and Gmail retry/snapshot fanout and one-notice WordPress rendering remain MVP-readiness gaps, not reasons to add substantial architecture.

## Decision: manually seed first snapshot (13 Nov 2026)

User plans to simplify baseline setup by **manually inserting/updating the initial `premuda_line_state` row**, instead of automatic first-snapshot initialization. User intends to delete `Is First Snapshot?`; recommended deleting `First Snapshot Requires Review` too, and reconnecting `Compare Snapshots` → `Has Page Changed?`. **Not yet confirmed as completed.**

Critical fail-closed safety: in `Compare Snapshots`, right after `const previousText = previous.pageText?.replaceAll('\\\\n', '\\n') ?? null;`, add `if (previousText === null || !previousText.trim()) throw new Error('Missing TP Line baseline snapshot');` so a lost baseline fails rather than causing `Has Page Changed?` to silently take its False branch. Manual seed must contain official current `HTML.pageText` verbatim and the corresponding computed `pageHash`, `lineKey='TPLine-9401'`, `lastCheckedAt` ISO timestamp; edit any existing row rather than duplicate because `Get Previous Snapshot` has `limit=1`. Preserve test/sim disabled state and inactive workflow until controlled E2E launch.

## 16 Nov 2026 — TypeSafe AI1 to WordPress focused audit

Latest accessible upload `Premuda - Line Status Monitor (3).json` has 22 downstream reachable nodes (from `TypeSafe AI1`), including Stop and Update Snapshot. Exact graph/code audited; user may have made newer unexported edits. **Keep the core detection, deduplication, persistence, Gmail approval, decision save, strict approval IF, safe HTML and WP update.** Batch handling is not pure testing: multiple dates/cancellations may arrive in one poll. Don't recommend blindly deleting connected nodes.

**Conservative consolidation opportunity — six-node post-insert verification/test guard:** `Get Stored Premuda Events (Verify)`, `Verify Complete Premuda Batch`, `All Premuda Events Stored?`, `Stop - Incomplete Batch`, `Snapshot Update Guard`, `Safe to Update Snapshot?`. These can be removed only **after** replacing their contract with a simple success/expected-key check in `Prepare Approval Candidates` and rewiring both new-event and no-new-event branches into `Update Snapshot`; NO_RELEVANT_CHANGE also checkpoints. This change loses the explicit DB re-read guarantee unless new insert result verification is carefully designed; discuss tradeoff. More aggressive `If Row Does Not Exist` per-item redesign is possible (n8n Data Table officially supported) but would require special all-duplicate/batch-completion handling. No edits have yet been made.

**Must fix:** Latest export shows enabled WP `Update a page`; ensure disabled pre-test. WP content `{{ $json.content }}` currently lacks n8n export leading `=` for expression, so switch to Expression. `Build WordPress Content` lacks Code mode and defaults Run Once for All Items, incompatible with `$json` and object return; set Run Once for Each Item. `Save Approval Decision` per-item eventKey mapping through Gmail wait is untested and row output is needed by downstream IF/Code. NO_RELEVANT_CHANGE route leaves snapshot unchanged. The code still doesn't handle removed cancellation or delays/resumptions even though Jev classifies them as relevant; maintain manual review in initial interruption-only MVP. WordPress page overwrite issue for multiple current notices. Keep workflow inactive and publication disabled while editing.

## 16 Nov 2026 — WordPress node settings confirmed

User checked the **current n8n editor settings**, correcting ambiguity in the older JSON export:
- `Build WordPress Content` is in **Run Once for Each Item** mode (correct for `$json` and single-item object return).
- `Update a page` is **disabled**; its Content field is explicitly in **Expression** mode with `{{ $json.content }}` (correct in editor; earlier export lacked an `=` prefix, but user confirms expression setting).

Therefore **no additional change is needed for these two points**. This confirms configuration, not a tested WP publish. Remaining priority from focused audit: `TypeSafe AI1` `NO_RELEVANT_CHANGE` needs snapshot checkpoint path; approval→Save Approval Decision item matching / updated row output need controlled E2E validation; multiple-current-notice WP overwrite and pending-email retry require minimum MVP decision. Keep workflow inactive / publishing disabled until supervised test.

## Step 59 — NO_RELEVANT_CHANGE snapshot checkpoint wiring (16 November 2026)

User said `go` to the focused suggestion to fix the `NO_RELEVANT_CHANGE` branch. **Step instructions provided; not yet user-confirmed:** connect the middle output (`NO_RELEVANT_CHANGE`) of `TypeSafe AI1` directly into existing `Update Snapshot` Data Table update node; preserve the existing `Safe to Update Snapshot?` TRUE → `Update Snapshot` connection. `Update Snapshot` already maps pageText/pageHash/lastCheckedAt from `$('Compare Snapshots').first().json` and matches `lineKey=TPLine-9401`; no new node or code. Keep `Update Snapshot` disabled and main workflow inactive until controlled E2E test. Only the irrelevant-change route can checkpoint without any new event; `NEEDS_REVIEW` still stops without checkpoint; `RELEVANT_CHANGE` retains existing verified-event/snapshot path. Once user confirms, move to approval→decision→WordPress correctness. Do not claim snapshot is updating while the node is disabled.

## Visual workflow guide created (16 November 2026)

Added [`docs/FLOW_GUIDE.md`](../docs/FLOW_GUIDE.md) and a link from README. It contains GitHub-rendered Mermaid diagrams for the intended high-level path, the two Data Tables, and the 31-node trigger-reachable exported workflow; also examples and a clear distinction between exported state and unverified later editor edits. A standalone offline interactive HTML guide was also generated and delivered as a conversation file (`premuda-line-monitor-visual-guide.html`) with detailed clickable nodes. The HTML is not itself hosted by GitHub Pages; user can open downloaded file in any browser. Do not treat this guide as proof that unconfirmed editor changes occurred or that publishing is active. Update diagrams after future confirmed workflow exports.

## Step 59 confirmed — unrelated changes checkpoint (16 Nov 2026)

User confirms completing Step 59 in the n8n editor: `TypeSafe AI1` second output `NO_RELEVANT_CHANGE` now connects to the existing `Update Snapshot` Data Table node (in parallel with the existing guarded relevant-event path). **User-reported, not re-exported.** `Update Snapshot` remains expected disabled and workflow inactive until supervised end-to-end launch. This fixes the earlier missing checkpoint route logically once the writer is enabled; do not claim updates actually persist while disabled.

**Next priority:** Real end-to-end pathway. Before enabling sends/writes, confirm `Prepare Premuda Event` no longer creates TEST events (`IS_SIMULATION=true` was present in last export); strict non-test eligibility must be retained. Then verify Gmail response maps to the intended saved event (the export's `Save Approval Decision` uses `$('Prepare Approval Candidates').item.json.eventKey`) and that Data Table Update's output contains the fields the WordPress gate needs. Prefer a *single supervised E2E test* over multiple isolated mock-node tests. WordPress Update remains disabled until safe controlled publish. Do not add extra workflow infrastructure.

## 16 Nov 2026 — Step 60 latest export audit (31 nodes)

Reviewed user-uploaded `Premuda - Line Status Monitor (1)(1).json` after Step59. **31 nodes total** (2 sticky), manual trigger connected, `active=false`, no pinned data, `Schedule Trigger` disabled AND **disconnected** with intervals `[{field:'minutes',minutesInterval:30},{}]`, timezone Europe/Zagreb. The eight old disconnected legacy nodes and first-snapshot gate are deleted. HTML selector now `section.content`; simulation/TEST flags gone in `Prepare Premuda Event`; eventKey is `TPLine-9401-<date>-<hash>`, approvalStatus `pending`. `TypeSafe AI1` second `NO_RELEVANT_CHANGE` output is correctly wired to `Update Snapshot`.

**Safety state:** `Insert Missing Premuda Events` is now **ENABLED**; `Update Snapshot`, `Approve Premuda Notice`, `Save Approval Decision`, `Update a page` are all **disabled**. A manual run with a newly detected notice can persist a `pending` event without emailing it; on a future run the `missingEvents`-only approval branch won't send for stored events. **Immediate recommendation: disable `Insert Missing Premuda Events` until the other end-to-end pieces are ready; keep all writes/sends/public publishing disabled during repairs.**

**Small fix required:** `Compare Snapshots` still checks `/STANJE LINIJA/i.test(currentText)` even though the extraction source is now `section.content` (heading may be outside); replace with explicit nonempty extracted text validation and a clear selector-missing error, retain missing-baseline guard. Remove unreachable `first_snapshot` branch in Compare Snapshots eventually (cosmetic).

**E2E issues still unproven:** `Save Approval Decision` eventKey filter `$('Prepare Approval Candidates').item.json.eventKey` may depend on Gmail wait/resume item linking; verify updated Data Table row output contains status, announcementText, operator and eventKey before enabling WP. `Prepare Premuda Event` classifies only interruption phrases, with other relevant changes becoming `needs_review`; `Snapshot Update Guard` returns allowSnapshotUpdate=false and the IF false goes nowhere (silent stop, unchanged snapshot). Recommend fail visibly for unsupported changes in supervised MVP. Snapshot writer is fanned out concurrently with Gmail; if Gmail send fails, stored pending notice will not be retried. WordPress builder overwrites entire page with one notice. Need minimal plan for multiple current dates and manual failure recovery; no large queue/incident system. Official TP Line page as opened 16 Nov 2026 shows generic 'no announcements' text, so a genuine new notice may not currently be available for positive-path test.

**Next action:** Ask user to disable `Insert Missing Premuda Events` now if active, and update Compare Snapshots HTML empty check. Then progress through deliberate E2E enable order: ensure source and baseline; re-enable insert and snapshot + Gmail + Save Approval Decision together for a supervised real notice, keep WordPress disabled until mapping verified and public content safe; enable WP last. Keep Schedule Trigger disabled/disconnected until reliable.

## Step 61 confirmed; Step 62 restrict approval update to pending row (16 Nov 2026)

User confirms **Step 61 done** in n8n editor: `Insert Missing Premuda Events` temporarily disabled; `Compare Snapshots` replaced `!/STANJE LINIJA/` heading dependency with an empty-`section.content` extraction error, retaining missing-baseline guard. This is user-reported and not yet re-exported. Main workflow inactive, schedule disconnected and disabled, snapshot writer/approval Gmail/Save Approval Decision/WordPress update expected disabled.

**Step 62 (next action, not yet confirmed):** In `Save Approval Decision` (n8n Data Table operation Update on `premuda_line_announcements`), keep `eventKey = {{ $('Prepare Approval Candidates').item.json.eventKey }}` and add a second filter `approvalStatus = pending` with **Must Match: All Conditions**; leave it disabled. This prevents an already approved/rejected row from being changed by a stale or duplicate callback. Existing approvalStatus expression `$json.data.approved === true ? 'approved' : false ? 'rejected' : 'needs_review'` stays for now. The official n8n DataTable API returns updated rows, so its output is expected to include the original announcement fields for `Approved for WordPress?`, but **eventKey linked-item association across Gmail Send and Wait remains unproven and must be tested in a supervised execution**. Do not enable Gmail/Save until insert and controlled test are coordinated. For tests, avoid real public WP update.

**MVP remaining:** single supervised execution using a clearly marked fixture or an actual new 9401 notice (official page may currently have none), verify Gmail approval result matches the exact pending eventKey and that Save Approval Decision emits complete updated row, then verify generated WP content without publishing; only enable WordPress after accuracy/freshness and multi-notice behavior are assessed. Pending-event email delivery retry remains manual-recovery limitation for supervised pilot. No new node/workflow needed for Step 62.

## Step 62 confirmed; Step 63 controlled approval-to-WP chain fixture (16 Nov 2026)

User confirms completing Step 62: `Save Approval Decision` Data Table Update has `Must Match: All Conditions` with `eventKey={{ $('Prepare Approval Candidates').item.json.eventKey }}` AND `approvalStatus=pending`. ApprovalStatus mapping unchanged, node remains disabled. This is user-reported, not independently re-exported. Current official n8n Data Table node documentation allows multiple conditions and `Dry Run`, and node normally returns updated rows; `.item` ancestry through Gmail Send and Wait still needs a single supervised test.

**Step 63 requested (not yet confirmed):** Create exactly one temporary, clearly identified synthetic `pending` 9401 entry in `premuda_line_announcements` for one controlled approval→persistence→HTML-render test; proposed unique key `TPLine-9401-MVP-TEST-001` (keep distinct from existing). operator TP Line, line 9401, status interrupted, announcementText `TEST ONLY — OVO NIJE STVARNA OBAVIJEST. Provjera Gmail odobrenja i WordPress prikaza.`, official source URL, approvalStatus pending, detectedAt current ISO. Keep `Update a page` disabled, schedule disabled, workflow inactive, `Insert Missing Premuda Events`, `Update Snapshot`, `Approve Premuda Notice`, `Save Approval Decision` disabled until controlled execution. This test record is a deliberately publish-eligible-shaped object; **must delete it immediately after controlled test**; never activate WordPress while record/pin test exists. After user confirms row setup, pin matching single item as `Prepare Approval Candidates` output, temporarily label Gmail `[TEST]`, enable Gmail and Save Approval Decision (WordPress stays disabled) and manually run the approval branch. Inspect returned eventKey+status+HTML content and restore settings/pin, delete fixture. This is a single consolidated downstream test, not a live full-source positive test (which requires a genuine official 9401 notice).

**Safety:** The broader source-to-publish workflow remains unproven; the approved-event status update, Gmail item linking and WordPress rendering are the immediate targets. No fake record should ever be published to public WP page.

## Step 63 confirmed; Step 64 single synthetic approval chain execution (16 November 2026)

User confirmed manually inserting the single synthetic test row in `premuda_line_announcements` (user-reported, not separately verified): `eventKey=TPLine-9401-MVP-TEST-001`, operator `TP Line`, line `9401`, status `interrupted`, `announcementText='TEST ONLY — OVO NIJE STVARNA OBAVIJEST. Provjera Gmail odobrenja i WordPress prikaza.'`, official source URL, approvalStatus `pending`.

**Step 64 (requested, not yet confirmed):** One controlled isolated downstream test to verify Gmail response item-linking, DB row update, and WP HTML generation. Temporarily disconnect `Safe to Update Snapshot?` → `Prepare Approval Candidates`, disconnect `Manual Trigger` → `HTTP Request`, connect `Manual Trigger` → `Prepare Approval Candidates`. **Crucially disconnect** `Build WordPress Content` → `Update a page`, and keep public WordPress update **disabled**. Edit/pin single mock output on `Prepare Approval Candidates` using exactly the synthetic row's `eventKey,operator,line,status,announcementText,sourceUrl,approvalStatus`; pinning is manual-test-only according to n8n docs. Temporarily subject Gmail `[TEST] Premuda — approval-to-WordPress`, enable **only** `Approve Premuda Notice` and `Save Approval Decision` (other writers remain disabled); manually execute once and click **Approve** in the email. Expected: `Save Approval Decision` matches both eventKey + pending and returns updated row with `approvalStatus=approved`; `Approved for WordPress?` True; `Build WordPress Content` emits escaped HTML containing conspicuous test notice. **No publication** because WP is disabled AND physically disconnected. User to report output of `Save Approval Decision` and `Build WordPress Content`, or any failure/error. Do not claim this tests live source detection or all multiple-item linkage. If `.item` linking breaks on Gmail wait/resume, fail and fix before live.

**After success:** restore original wiring and Gmail subject, disable Gmail and DB Update again, **unpin** `Prepare Approval Candidates`, delete the test row (ensure no accidental publishing). Keep workflow inactive, schedule disconnected, WP disabled. Do not attempt a second execution of the same approved test row without resetting it to pending because the new DB filter won't match; test success is one-shot.

## Step 64 test result: approval saved with whitespace (16 Nov 2026)

User ran isolated supervised Gmail approval→Save Approval Decision test and supplied Data Table row output (from `Approved for WordPress?` input): `eventKey=TPLine-9401-MVP-TEST-001`, row `id=15`, `operator=TP Line`, `line=9401`, `status=interrupted`, full TEST ONLY announcement preserved, but `approvalStatus="\\napproved\\n"` (literal newline around approved). `updatedAt=2026-11-16T14:46:23.696Z`. This **confirms correct event was updated and original row fields were returned** through Gmail's wait/resume and the Data Table Update, resolving prior item-linking concern for **one event only**. However, exact-match IF `Approved for WordPress?` evaluates False on `\\napproved\\n`, so downstream content builder did not run. No WordPress publication; WP node disabled and physically disconnected.

**Step 65 (requested, not yet confirmed):** In `Save Approval Decision`, replace `approvalStatus` value expression with a single line, no newline **outside** braces: `{{ $json.data?.approved === true ? 'approved' : $json.data?.approved === false ? 'rejected' : 'needs_review' }}`. Earlier export included `=\\n{{ ... }}\\n` and n8n saved surrounding whitespace verbatim. Edit row `id=15` manually in `premuda_line_announcements` to `approvalStatus='approved'` (no whitespace). Do NOT resend email / rerun Save Approval Decision because new `approvalStatus=pending` filter would not match this already approved row. **Existing n8n execution data remains unchanged even after DB row edit**; for next IF→HTML test use a fresh retrieval of row 15 or a correctly edited/pinned fixture fed only into the IF, while keeping WP disabled and disconnected. After content validation, delete TEST row, remove pins, restore wiring and email subject, and re-disable Gmail and DB Update. Keep workflow inactive/schedule off until controlled real-source end-to-end launch. No additional infrastructure.

## Step 65 confirmed; Step 66 pin corrected status for downstream-only HTML test (16 Nov 2026)

User confirmed Step 65: rewrote `Save Approval Decision` approvalStatus expression to a **single line with no surrounding newline whitespace**, and corrected existing synthetic row `id=15` `eventKey=TPLine-9401-MVP-TEST-001` approvalStatus to exactly `approved`. User-reported, not freshly verified. Prior controlled Gmail approval did correctly update row id=15 and preserved all announcement fields; `Approved for WordPress?` previously took False due to `\\napproved\\n` status.

**Step 66 requested, not yet confirmed:** To test only IF/HTML (no duplicate Gmail, no DB write, no public WP call), open `Save Approval Decision` output, use **Edit Output** on prior returned row, change only `approvalStatus` to `approved`, and **pin** that one-row corrected output. Retain eventKey/operator/line/status/announcementText/sourceUrl. Keep Gmail `Approve Premuda Notice` and `Save Approval Decision` disabled for this downstream-only test; `Update a page` must be **disabled and disconnected**. Next step after user confirms pin: execute only `Approved for WordPress?` and then `Build WordPress Content`, verify True and escaped HTML containing TEST ONLY, with **no WordPress publishing**. Later unpin corrected data, restore all original temporary connections and Gmail subject, delete synthetic row after test, verify no outstanding pins; workflow/schedule remain inactive.

## Step 66 confirmed; Step 67 test WordPress HTML only (16 Nov 2026)

User confirms **Step 66 done**: pinned a manually corrected one-item mock output on `Save Approval Decision`, with the synthetic row `TPLine-9401-MVP-TEST-001` `approvalStatus='approved'` (no surrounding newlines) and original announcement fields. This pin is user-reported, not re-exported. Gmail and DB update expected disabled, and WordPress node disabled/disconnected for the test.

**Step 67 requested, not yet confirmed:** Click **Execute step** on `Approved for WordPress?` using the pinned `Save Approval Decision` output. Confirm **True**. Then click **Execute step** on `Build WordPress Content` and inspect `content` HTML for escaped synthetic `TEST ONLY — OVO NIJE STVARNA OBAVIJEST...` notice plus heading and official TP Line link. Do **not** connect or enable public `Update a page`; do not rerun Gmail or Save Approval Decision. If n8n doesn't propagate pin data past disabled upstream node, stop and report rather than retry a whole workflow.

**After success:** Clean up all temporary pin/edit-output fixture data, reconnect `Manual Trigger`→`HTTP Request`, disconnect `Manual Trigger`→`Prepare Approval Candidates`, reconnect `Safe to Update Snapshot?`→`Prepare Approval Candidates`, restore Gmail subject `[PREMUDA] TP Line 9401 — odobrenje objave`, and restore `Build WordPress Content`→`Update a page` only while WP remains DISABLED. Delete synthetic row id=15 `TPLine-9401-MVP-TEST-001` from announcements table after test to prevent accidental publish. Keep schedule disabled/disconnected, workflow inactive. For actual first supervised live-source test, coordinate enabling insert, approval Gmail, Save Decision, snapshot writer; validate approved-data mapping and content freshness before public WP. No extra infrastructure.

## Step 67 passed — Gmail approval to WordPress HTML verified (16 Nov 2026)

User confirmed that the **`Approved for WordPress?` True branch** and **`Build WordPress Content` execution** worked as expected after pinning a corrected synthetic `Save Approval Decision` output. Combined with the prior controlled Gmail approval and DB-update test, this verifies for **one synthetic event**: Gmail approval response returns, `Save Approval Decision` matched and updated row id=15 by eventKey, Data Table update returned full row, exact `approvalStatus='approved'` passes IF, and WordPress HTML generation succeeds. **No live WP publication occurred**, since the WP update node remained disabled/disconnected; neither real-source detection nor multiple events nor full single execution end-to-end is proven.

**Step 68 now requested, not confirmed:** Remove all mock output pins (`Save Approval Decision`, `Prepare Approval Candidates` if any), delete test row `id=15` `TPLine-9401-MVP-TEST-001` from `premuda_line_announcements`, restore `Manual Trigger` → `HTTP Request` and remove temporary `Manual Trigger` → `Prepare Approval Candidates`, restore `Safe to Update Snapshot?` → `Prepare Approval Candidates`, reconnect `Build WordPress Content` → disabled `Update a page`, restore Gmail original subject `[PREMUDA] TP Line 9401 — odobrenje objave`. Keep `Approve Premuda Notice`, `Save Approval Decision`, `Update Snapshot`, `Update a page` disabled, `Insert Missing Premuda Events` expected disabled since Step61, Schedule Trigger disabled/disconnected, workflow inactive. Save but DO NOT execute yet.

**Next goal:** one supervised genuine source-to-approved-page run with guards: status extraction, baseline checkpoint and fresh official notice; controlled enablement sequence, no accidental public test publication. Avoid new infrastructure and extended test framework.

## Step 68 confirmed; Step 69 baseline preflight (16 Nov 2026)

User confirmed Step 68 finished (user-reported, not fresh export): deleted synthetic `TPLine-9401-MVP-TEST-001` announcement row id=15; removed test pins and restored normal Manual Trigger → HTTP Request, Safe to Update Snapshot? → Prepare Approval Candidates, Build WordPress Content → disabled Update a page; reverted temporary Gmail [TEST] subject; left send, DB update, snapshot and public WP writers disabled; Schedule Trigger remains disabled/disconnected; workflow inactive. Earlier controlled test established Gmail approve response, matching DB row update, IF true and safe WordPress HTML generation **using synthetic event**, with public publishing deliberately off.

**Step 69 (requested, not yet confirmed):** Run **only `Compare Snapshots` (Execute step) with the current HTTP/HTML upstream data** to verify saved `premuda_line_state` baseline corresponds to `section.content` extraction. Ask user for `comparison`: `unchanged` expected for same current content, `changed` requires reviewing difference, error requires fixing source extraction/baseline. Do not enable write/send/WP nodes or main workflow yet. This is a preflight of real source and manually seeded snapshot, not another complex test. After confirming, plan controlled activation order for first genuine 9401 incident; ensure no stored pending event can be stranded without approval, and protect WP page from multiple notice overwrite.

## Step 69 live-source preflight: changed due to old baseline (16 Nov 2026)

User ran `Compare Snapshots` against live `HTML.section.content` and supplied `comparison='changed'`, `pageHash='7a944073'`, `checkedAt='2026-11-16T15:08:00.357Z'`. Current text includes `Windy [/files/pages/windy.jpeg]\n\nSTANJE LINIJA\n\nPRATITE STATUS...\n\nAko nema objavljenih obavijesti, sve linije trenutno plove prema redu plovidbe i nema očekivanih prekida.` Old `previousPageText` was the 13 Nov full-body extraction including logos, old 9604/9808/9406 disruptions. **No TP Line 9401/Premuda notice in current or prior text.** Difference reflects both new extraction scope and changed/removed unrelated notices, not newly confirmed 9401 interruption. This is expected, no need to route through Jev or create an event.

**Step 70 requested, not yet confirmed:** Manually update the **existing** `premuda_line_state` row `lineKey='TPLine-9401'`, writing the exact `currentPageText` (preserve line breaks) from the above execution to `pageText`, `pageHash='7a944073'`, `lastCheckedAt='2026-11-16T15:08:00.357Z'`. Do **not** overwrite with `previousPageText` or insert a duplicate row. Then fresh HTTP/HTML/Compare Snapshots should yield `unchanged` if official page hasn't changed again. Continue with writer/sender/publishing nodes disabled and workflow inactive until controlled live E2E. Absence of notices is not independent proof of a particular sailing's operational status.

## Step 70 baseline verified unchanged; Step 71 snapshot writer enable (16 Nov 2026)

User confirms the latest fresh `Compare Snapshots` output is `comparison='unchanged'` after manually updating `premuda_line_state` with the current official `section.content` pageText and matching hash. This completes Step 70 and validates that the updated baseline matches the extracted page. No new 9401 disruption was detected; source-to-approval flow has not run with a real notice.

**Step 71 (suggested, not yet confirmed):** Enable **only `Update Snapshot`** (existing Data Table Update on `premuda_line_state`) so `TypeSafe AI1`'s confirmed `NO_RELEVANT_CHANGE` output can checkpoint unrelated website changes without repeated Jev evaluation. The writer is also reached via `Safe to Update Snapshot?` on safely persisted live event batches. **Keep** `Insert Missing Premuda Events` disabled, `Approve Premuda Notice` disabled, `Save Approval Decision` disabled, `Update a page` disabled, Schedule Trigger disabled/disconnected and workflow inactive. Save but do not run a full changed-notice execution. No email, new-event insert or WP publication is enabled by this change alone. Next checkpoint: coordinated first live-event approval readiness (prevent pending event stranded by failed Gmail send; manual recovery for supervised pilot), then supervised full source-to-approved-content test.

## Step 71 confirmed — Update Snapshot enabled; next approve-path activation (16 Nov 2026)

User confirmed enabling `Update Snapshot` as Step 71. Main workflow remains inactive, Schedule Trigger disabled/disconnected. Per last workflow export and prior user reports, `Insert Missing Premuda Events` disabled, `Approve Premuda Notice` disabled, `Save Approval Decision` disabled, `Update a page` disabled. Manual baseline at last check returned `comparison='unchanged'`. The snapshot writer is now enabled on both `TypeSafe AI1.NO_RELEVANT_CHANGE` and guarded relevant-change branch, but scheduled automatic polling remains off. This is user-reported, not re-exported.

**Step 72 next, not yet confirmed:** Enable `Approve Premuda Notice` (Gmail Send-and-Wait) and `Save Approval Decision` (data table update) **together**, save workflow, **do not execute yet**. Keep `Insert Missing Premuda Events` disabled until just before a single supervised manual real-source run, `Update a page` disabled, workflow inactive, Schedule Trigger disabled/disconnected. Need ensure no TEST pins remain, Gmail subject restored, pending-row filter on eventKey+approvalStatus, and that live official source has actual new 9401 interruption before expecting positive path. Later enable insert immediately before supervised run so a new event cannot be persisted while Gmail is off. The WordPress node must remain off until content is inspected, and approved notice may need a manual publish/replay if WP remains disabled during the run. **Known risks:** mixed/unsupported relevant events are inserted prior to Snapshot Update Guard then silently blocked; should add a fail-closed pre-insert validation in `Prepare Premuda Event` before live send. If Gmail fails after insertion, missingEvents-only selector cannot retry; supervised manual recovery needed, no unattended release until fixed. Do not add new infrastructure; focus on reliable initial single-interruption case.

## Combined Step 72 complete; prepare safe WordPress draft publication (16 Nov 2026)

User confirms the combined Step 72 completed (user report, no new export): `Prepare Premuda Event` now fails closed if any new 9401/Premuda notice lacks interruption phrase `plovidba u prekidu|ne plovi|otkazan` **before any event row insertion**. `Insert Missing Premuda Events`, `Approve Premuda Notice`, and `Save Approval Decision` enabled together. `Update Snapshot` already enabled. `Update a page` disabled; Schedule Trigger disabled/disconnected, workflow inactive; no execution with current no-notice baseline. Previous isolated synthetic test established Gmail approval → correct full DB row → IF True → HTML rendering, with no public WordPress write. Old TP Line baseline synced and returned `unchanged`.

**Current objective:** Prepare real WordPress integration safely without exposing simulated content. Prior tests of WordPress Get/Update succeeded on a *draft*, page ID 1569, but draft status should be checked again before allowing the node to execute. Do not enable scheduled production or the public page until safe presentation of more than one approved notice has been decided. `Build WordPress Content` presently replaces the whole page with a single approved event; approval after subsequent updates would overwrite earlier content. For initial supervised single-notice pilot, this limitation must be visible to reviewer; for public recurring status service, create an aggregation or show it explicitly as latest notice, never imply it lists every active disruption. Pending email failure after snapshot advanced is also an unresolved manual-recovery risk; require supervision until retry strategy is settled.

**Next combined task, to be confirmed with user:** verify page id 1569 remains an unpublished WordPress draft, back up current draft content, verify `Update a page` still targets id 1569 with `={{ $json.content }}`, then enable WP node **only while draft status verified**, leave schedule disconnected/workflow inactive. No runtime execution yet. If page already public, stop and don't enable node. Later validate a supervised draft update and clean public copy before switching live.

## WordPress draft write confirmed — Step 74 (16 Nov 2026)

User confirms isolated `Update a page` execution **successfully updated WordPress page 1569**, and page **remained Draft**. This is the first successful connected WordPress draft-write verification, distinct from earlier successful Gmail→DB→HTML test. It is **not** a full source→approval→publication end-to-end execution; page still unpublished.

**Immediate safety check, NOT confirmed done:** Did user restore original WordPress draft content from backup, **unpin test output** on `Build WordPress Content`, and restore regular connections `Manual Trigger → HTTP Request` and `Approved for WordPress? → Build WordPress Content → Update a page`, removing temporary `Manual Trigger → Build WordPress Content`? Do not run or activate workflow while test content remains pinned or temporary wiring remains. Prefer disabling `Update a page` again during cleanup, then enabling only when launch safeguards are resolved. Schedule remains disabled/disconnected and workflow inactive.

**Remaining launch-critical blockers:** `Build WordPress Content` replaces the entire WP draft with the *one* approved notice, overwriting earlier notices; change public representation to latest-only explicitly or aggregate current approved notices. Gmail Send-and-Wait failure after pending event persistence+snapshot advance strands a pending record (approval candidates only receive missingEvents); choose minimal alert/manual replay for supervised pilot or implement reliable retry before unattended scheduling. Snapshot, Jev, and data pipeline verified only for an unchanged live page, not a real new 9401 interruption. Never treat disappearing notices as confirmed resumption. Test data must not be published.

## Lean final safeguards: append-only approved notices + manual Gmail recovery (16 Nov 2026)

User requests the last two safety improvements **without overengineering**. Reviewed exact 16 Nov n8n export `Premuda - Line Status Monitor (1)(1).json`: `Build WordPress Content` is Code `runOnceForEachItem`, currently renders and overwrites entire page from approved event; `Update a page` targets WordPress page 1569 with `={{ $json.content }}`; `Prepare Approval Candidates` includes *only* `Find Missing Premuda Events.missingEvents`; `Save Approval Decision` matches by eventKey and pending (user's later change); `Update Snapshot` fires in parallel with Gmail approval candidate selection. WordPress draft write succeeded per user, page stayed draft. **User has not explicitly confirmed Step 75 post-test cleanup**; require all test pins unpinned, original page backup restored and normal connections in place before running live.

**Minimal implementation agreed/proposed:** Add one WordPress **Get a page** node immediately between `Approved for WordPress?` True and `Build WordPress Content`; fetch id 1569 and read unrendered `content.raw` (WordPress REST needs `context=edit` authentication; built-in Get node might not expose raw—**verify output before code deployment**, don't fall back blindly to rendered). In existing Build node, read approved event via linked `$('Approved for WordPress?').item.json`, re-apply current TP Line/9401/interrupted/approved/source/announcement validation; read page id/status/raw; create one timestamped HTML section with stable eventKey in safe HTML `id`, prepend to current page content, and if id already present leave content unchanged. Preserve all other WordPress copy and previous approved entries. Keep page as a **dated announcement log**, not a purported list of currently active cancellations; superseded older entries require manual removal/labeling. Keep WordPress disabled until verified draft-only. Limit to supervised single-event cases (concurrent callbacks could race on read/modify/write; multi-event launch must be serialized/reviewed).

**Gmail failure recovery without new systems:** DB `pending` event remains, execution appears in failed Executions if send errors, and snapshot may already have advanced, so **ordinary rerun does NOT retry the email automatically**. Inspect failed run and `premuda_line_announcements` for exact eventKey; verify official TP Line notice is still current; re-feed that single existing DB row through `Prepare Approval Candidates` using the previously tested temporary manual fixture/pin isolation approach, then approve it, confirm status updated and WordPress draft rendered. Restore connections/unpin after; do not insert a duplicate event or re-run full source ingestion on the same event. For **supervised MVP** check failed Executions and pending rows manually after each poll. This does **not constitute unattended failure recovery**; no schedule-unattended launch until an alert or recurring pending-check is in place, or user explicitly accepts manual checks. No additional workflow/queue now.

**Current task to user:** Confirm Get a page node actually emits `content.raw`; if absent, use authenticated GET `/wp-json/wp/v2/pages/1569?context=edit` before proceeding. No live publish/test until confirmed safe. Update doc when implemented and verified.

## Revision: rebuild WordPress from approved Data Table records (17 Nov 2026)

User correctly proposed **replacing the entire dedicated `stanje-linija` WordPress page on each approval with a fresh rendering of all approved DB records**, instead of Get WordPress raw + append. This **supersedes the earlier Step 76 Get Status Page (Raw) plan**. Built-in WordPress Get Page returned `content.rendered` only; user doesn't need `content.raw`. Keep draft and WP update disabled until verified. Official n8n docs confirm Data Table Row Get with multiple filters, All Conditions and Return All; Code node Run Once for All Items using `$input.all()` produces one page item.

**Minimal new structure:** `Save Approval Decision → Approved for WordPress? [true] → Get Approved Premuda Notices (Data Table Row/Get on premuda_line_announcements; match all: operator=TP Line, line=9401, status=interrupted, approvalStatus=approved; Return All=on) → Build WordPress Content (change to Run Once for All Items, generate one complete HTML page from all returned valid records) → Update a page (WP page 1569, disabled)`. Disconnect/remove temporary WordPress Get nodes. No need HTTP raw. Render static page heading and **dated list of previously approved notices**, not unsupported claim that each interruption remains active. Validate eventKey canonical format `TPLine-9401-DD.MM.YYYY-<hex hash>`, source official URL, announcementText nonempty, no `TEST ONLY`; escape HTML; sort by detectedAt descending; dedup by eventKey or reject duplicates; one output item with `{content, noticeCount}`. Fail closed when no valid announcements rather than overwriting WP with an empty list.

**Important safety:** Old historical test rows exist in announcements table; even matching approved+eventKey format is not proof a record is genuine! Inspect/purge/reclassify old simulated `approved` rows manually before first real WP run. `TEST-` keys and `MVP-TEST` must not reach page. No auto-resumption: disappearing notice is NOT proof of service restoration, and approved rows may be outdated; page heading should say last approved notices and link source, with manual archival/review. Concurrent approvals can still race to overwrite each other's build; for supervised pilot approve serially and check final page. Gmail failure remains manual recovery via n8n Executions + pending Data Table row; snapshot may already have advanced, so original full rerun won't resend. Workflow inactive/schedule off until pilot.

**Next user action:** configure Get approved events and code, verify read-only output of expected historical approvals (no unreviewed/test rows) before WP update. Prior Step75 temp wiring cleanup not explicitly reconfirmed; check restored Manual Trigger→HTTP Request and no pinned mock output before live.

## User simplification: WordPress should show approved current TP Line snapshot (17 Nov 2026)

User proposes further simplification: **overwrite dedicated WP status page with the TP Line information already scraped and held in `Compare Snapshots.currentPageText`** after approval; do not read either WordPress's existing content or historical approved events in Data Table for page generation. Agreed this is a sensible MVP *snapshot* model instead of notice log. This supersedes the previous plan to add a Data Table Get row(s) to build full page. No action yet completed; workflow inactive and WP disabled pending actual change.

**Key compatibility issue:** Currently `Prepare Approval Candidates` emits **one Gmail approval per new event**. Publishing the entire current Premuda snapshot from just one approved event could expose another unapproved or rejected notice. Need one approval for the whole relevant snapshot (batch), or **for very lean single-notice MVP** fail closed when current snapshot contains more than one distinct Premuda 9401 notice and require manual review. This limits scope but avoids a large refactor. Unrelated routes are present in raw `section.content`; decide whether to render only Premuda text (careful with multiline notices) or an explicitly labeled official TP Line complete status mirror. Verify original approved notice remains in captured `currentPageText` before publishing. Avoid stale publication if approval occurs long after scrape; compare with a fresh official fetch/check or require manual rereview. Never auto-claim resumption merely because old notice disappeared; WP content won't clear until an approved update/manual action. Retain Data Tables for deduplication, pending approvals and audit history, not WP content.

**Next:** Remove/keep disconnected any temporarily added `Get Status Page`, `Get Status Page (Raw)`, `Get Approved Premuda Notices`; connect `Approved for WordPress?` directly to `Build WordPress Content → Update a page`. Do not enable WP/schedule until builder is adapted and previewed. Favor minimal single-snapshot/single-confirmed-notice publishing gate and a clear official-source attribution; no new nodes needed for simple archived snapshot display. No real announcement available at the latest baseline check.

## Step 77 proposed: strict single-notice WP snapshot builder (17 Nov 2026)

User said "ok lets go" after opting for **approved current TP Line snapshot as the full WordPress page**, not WordPress append and not historical Data Table aggregation. Reopened exact latest n8n workflow export `Premuda - Line Status Monitor (1)(1).json` (16 Nov) and verified existing `Build WordPress Content` is `runOnceForEachItem`, `Approved for WordPress?` True originally connects directly to builder, `Update a page` page id=1569 takes `={{ $json.content }}`. Subsequent user changes not independently re-exported.

**Step 77 action given (NOT yet confirmed):** Restore direct `Approved for WordPress? True → Build WordPress Content → Update a page` connection. Remove temporary `Get Status Page`, `Get Status Page (Raw)` and any experimental approved-notices read node; no extra nodes. Replace **only** existing `Build WordPress Content` JS (keep `Run Once for Each Item`) so it takes approved Data Table row as `$json` and official scraped snapshot as `$('Compare Snapshots').first().json`, verifies approved+TP Line+9401+interrupted+canonical date/hex eventKey+exact official source+nonempty announcement+not TEST; checks snapshot lineKey `TPLine-9401` and `comparison=changed`, extracts \n-separated lines matching \b9401\b OR \bPremuda\b, requires exactly one line and normalized equality to approved `announcementText`, requires cancellation phrase; escapes HTML; builds full WP page consisting only of this approved scraped line with checkedAt timestamp, link, and caveat that this isn't verified live sailing status; returns `{...event,content,sourceCheckedAt}`. Blocks multi-notice, changes to scrape/approval mismatch and malformed snapshot, intentionally no all-clear inference. NOTE: This is a conservative **single relevant-line** model, not a mirror of unrelated TP Line statuses or a multiple-active-notice model. Exact Code node sample is in 17 Nov user conversation, not yet saved as source file in repo.

**Operation and launch safety:** `Update a page` must stay disabled; schedule disabled and workflow inactive. Confirm all temporary pins and Manual Trigger test links cleared, original WP Draft restored. **Manual Gmail recovery** remains via inspecting Executions + pending row and retrying failed execution if safe; no auto retries or alarms and no unattended launch yet. The builder references `Compare Snapshots` in the SAME resumed execution, so previous isolated output-pin test setup is not sufficient to test WP builder by itself; first successful real relevant notice approval path must be supervised and WP draft-only. Timestamp is time of initial scrape; user must manually verify source still current before approving because this implementation does not re-fetch after Gmail wait. If parsing has multiline notice format, fail closed; do not bypass count or equality guards without examining actual input.

## Step 77 confirmed; Step 78 supervised scheduled draft pilot (17 Nov 2026)

User confirms Step 77 done: removed extra WP read and historical Data Table read nodes, restored direct `Approved for WordPress? → Build WordPress Content → Update a page`, replaced builder with guarded single-notice TP Line 9401 snapshot renderer (Code `Run Once for Each Item`, approved row must match scraped source, blocks >1 relevant notice, missing/invalid snapshot and noninterruptions). Per user, original Manual Trigger→HTTP and test pins cleaned up and WP update still disabled, schedule disabled/workflow inactive. This is user-reported; revised builder has **not yet been exercised against a new actual 9401 notice**.

External TP Line status page checked Nov17: shows *no published announcements* at `https://www.tp-line.hr/hr/stanjelinija`. Last user-run snapshot comparison was `unchanged` after baseline sync; exact new official page may still change later. All segments were verified separately: synthetic event approval→DB→original WP HTML builder and standalone WP draft update, but updated snapshot builder+live branch+draft write have not run as one positive execution.

**Step 78 now requested (NOT confirmed):** start **supervised draft-only scheduled pilot**: confirm WordPress page 1569 remains a draft with test content removed, enable `Update a page` only while draft status verified, clean Schedule Trigger interval to one 30-minute interval (remove stray `{}`), connect Schedule Trigger→`HTTP Request` alongside existing Manual Trigger, keep timezone `Europe/Zagreb`, save and activate workflow. Check first scheduled run in n8n Executions; unchanged → Has Page Changed? False should stop with no writes/emails. This is **not a public launch**; don't make page Published while new builder hasn't handled a genuine changed 9401 notice. Human checks official TP Line before clicking approve; supervise failed executions and pending rows manually (no automatic alert/retry). Emergency stop: deactivate workflow or disable WP writer; do not bypass multi-notice safeguards or republish stale test notices. After a real positive approval, confirm WP draft updated and HTML displays correctly, then consider public publication.

## Step 78 first pilot execution: unchanged (17 Nov 2026)

User reports first run after Step 78 traversed `Has Page Changed? → false`. This is the expected no-change branch and does not invoke event insertion, Gmail approval or WordPress publication. User has **not yet specified whether the execution was triggered by Schedule Trigger or manually**; ask and verify scheduled polling has actually fired before treating the 30-minute cadence as confirmed. The latest source baseline matches the TP Line extracted text. Page 1569 must stay Draft until first real approved 9401 notice is safely rendered and posted to draft. Continue supervised review of failed runs and pending announcements (manual Gmail recovery, no unattended monitoring yet). No changes to node logic needed based on an unchanged run.

## Scheduled polling verified live (17 Nov 2026)

User confirms the first `Has Page Changed? → false` pilot execution was initiated by **Schedule Trigger**, not Manual Trigger. This verifies scheduling/activation and correct unchanged-snapshot early exit. No insertion/Gmail/WordPress path was exercised; WordPress page 1569 remains draft-only and must stay unpublished until a genuine approved new 9401 announcement is verified. Current configuration: scheduled 30-min checks, supervised pilot, human Gmail approval, WP page draft, manual review of failed Executions and pending Data Table rows. If any failure occurs, deactivate workflow until reviewed; a failed Gmail send after persisted event is not automatically retried. First real interruption still needed for end-to-end positive path, verify source still current when approving. No additional n8n config needed solely from unchanged scheduled run.
