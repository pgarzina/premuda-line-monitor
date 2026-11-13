# Next session — precise n8n checkpoint

**Updated:** 13 November 2026  
**Overall roadmap:** [../MVP_PLAN.md](../MVP_PLAN.md)  
**Status:** Test-only workflow. HTML is pinned with simulated notices; original Gmail and WordPress flows must remain disconnected.

## Latest confirmed results

- Previous snapshot lookup and comparison work: unchanged text skips Jev; unrelated changes are `NO_RELEVANT_CHANGE`; new 9401 cancellation is `RELEVANT_CHANGE`.
- Individual event deduplication **passed**: repeated identical `TEST-TPLine-9401-07.11.2026-876cf02b` was blocked by `If Row Does Not Exist`.
- An existing event was allowed to advance snapshot; second run returned `Has Page Changed? = false`.
- Two new synthetic 08.11/09.11 9401 notices were stored successfully, then snapshot advanced and next identical run skipped.
- The problematic parallel `If Event Already Exists` branch was **disconnected** to avoid check-after-insert behavior.
- New `Collect Premuda Events` Code node correctly grouped two new 10.11/11.11 synthetic notices into **one item containing two events**.
- `Get Stored Premuda Events` (Data Table Get by `operator=TP Line` and `line=9401`, Return All) fetched **9 existing event rows**.
- **Latest confirmed checkpoint (13 November 2026):** `Verify Complete Premuda Batch` returned `expectedCount=2`, `verifiedCount=2`, `missingCount=0`, `duplicateCount=0`, `allStored=true`, with the 10.11/11.11 TEST event keys, after two inserts (IDs 10 and 11) and independent Data Table re-read. All-existing, mixed, partial-failure and concurrency tests remain outstanding; snapshot not advanced by the new branch.

## Where to continue — next one-node test

1. **Passed:** `Find Missing Premuda Events` identified two missing TEST notices. `Has Missing Premuda Events?` True branch, `Expand Missing Premuda Events`, `Insert Missing Premuda Events`, independent `Get Stored Premuda Events (Verify)` and `Verify Complete Premuda Batch` all passed for this two-new-events scenario.
2. **Verified `Verify Complete Premuda Batch` output:** `expectedCount=2`, `verifiedCount=2`, `missingCount=0`, `duplicateCount=0`, `allStored=true` and the two original TEST event keys. No snapshot update in the new path.
3. **Confirmed 13 November 2026:** `All Premuda Events Stored?` IF on Boolean `{{ $json.allStored }}` routed the verified 2/2 result to True (1 item). The False output is not yet tested; no snapshot advance confirmed.
4. **New checkpoint:** Rerunning from the earlier part of the workflow now reaches `Has Missing Premuda Events?` False because both events exist. Its False output is not yet connected, so no execution reaches `Verify Complete Premuda Batch` or `All Premuda Events Stored?` on this path. This is expected and exposes the pending zero-missing routing work.
5. **Confirmed by inspection of user's exported n8n JSON (13 Nov 2026):** This False→`Get Stored Premuda Events (Verify)` connection already exists, as does Insert→same Get. `Get Stored Premuda Events (Verify)` has `executeOnce=true`. This proves wiring in export, not that the all-existing execution succeeded. The workflow export is inactive and `All Premuda Events Stored?` outputs remain disconnected.
6. **Confirmed (13 November 2026):** `All Premuda Events Stored?` routed the pinned incomplete-batch mock (`allStored=false`, `verifiedCount=1`, `missingCount=1`) to **False (1 item)**. Together with earlier True=1 success, this validates both IF routing outcomes, but not end-to-end failure handling.
7. **Next single action:** Unpin only the mocked output of `Verify Complete Premuda Batch`. Keep `HTML` pinned with synthetic notices. Do not execute Insert or update snapshot yet; once unpinned, test real all-existing route one node at a time.
8. The pinned verification mock (until unpinned) omits `lineKey` and `eventKeys`; it was only for the isolated IF test. Separate pinned `HTML` synthetic fixture remains in place.
9. After unpinning the verification mock, execute the real all-existing path, then test mixed/forced-error/concurrency cases. No snapshot advance, Gmail or WordPress enabled.
10. After all-existing and false-gate tests, add explicit failure handling and test mixed and forced-failure scenarios.
11. Do not re-execute the existing Insert node blindly; IDs 10 and 11 are already stored. Gmail, WordPress and snapshot update remain disconnected.

## Do not forget

- Current `Prepare Premuda Event` outputs `TEST-` keys, `approvalStatus=test` and `isSimulation=true`, but `isSimulation` is **not persisted** in the current announcements table. Prefix/status alone are insufficient protection for outward-facing actions.
- Original legacy whole-page hash + Gmail path stays disconnected. WordPress draft exists but no publishing is connected.
- Do not advance saved snapshot after an incomplete batch, or assume disappearance of notices means sailing resumed.
- Before a live run, unpin synthetic HTML, review test table rows, and safely build a fresh live baseline; first snapshot with active alert needs special handling.
- This session should focus on one n8n node at a time.
