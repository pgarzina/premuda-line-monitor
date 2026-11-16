# Next session — precise n8n checkpoint

**Updated:** 13 November 2026  
**Overall roadmap:** [../MVP_PLAN.md](../MVP_PLAN.md)  
**Status:** Test-only workflow. HTML is pinned with simulated notices; original Gmail and WordPress flows must remain disconnected.

> **Scope decision (13 Nov 2026):** Avoid further overengineering. Follow the [MVP product principle](../MVP_PLAN.md): focus on safe TP Line 9401 detection → one human approval → WordPress status update. Move complex incident logic, extensive testing/monitoring and new channels to [Later](../BACKLOG.md). Finish M1 with a concise end-to-end persistence check, one practical failure/retry check and simple no-overlap handling. Do not disable essential test/publication/uncertainty safeguards.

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
