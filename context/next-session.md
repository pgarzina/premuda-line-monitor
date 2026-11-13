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

1. **Two-new-event happy path verified (13 Nov 2026):** Missing TEST notices (10.11 and 11.11) were expanded, inserted (IDs 10 and 11), independently read, and full-batch verified (`allStored=true`, verified=2/2).
2. **All-existing path verified through batch Code node (13 Nov 2026):** With both events already in `premuda_line_announcements`, `Has Missing Premuda Events?` went False and the connected `Get Stored Premuda Events (Verify)` returned the existing rows (11 total, including IDs 10 and 11). `Verify Complete Premuda Batch` returned `expectedCount=2`, `verifiedCount=2`, `missingCount=0`, `duplicateCount=0`, `allStored=true`. No new inserts were reported.
3. **Safety gate isolated tests passed:** `All Premuda Events Stored?` returned True with a complete batch and False with a pinned incomplete mock. Mock was subsequently unpinned per user report, and real verification output now appeared.
4. **Confirmed (13 Nov 2026):** The real zero-missing batch then passed `All Premuda Events Stored?` on **True (1 item)**. Full all-existing flow is verified through the safety gate, with no insert.
5. **Mixed-case extraction passed (13 Nov 2026):** User reloaded n8n editor after changing pinned `HTML`, then re-ran `Prepare Premuda Event` and received **3 TEST events**: 10.11 `...2d67e0ff`, 11.11 `...b58b3f2`, and new 12.11 `...ecf20855`. The initial two-item result appears to have been stale execution/editor data after pin changes; no code edit needed.
6. **Latest result:** `Collect Premuda Events` reports `eventCount=3`, with distinct `eventKeys` for 10/11/12 Nov TEST notices. The posted output was abbreviated (`...`), so full `events` array not separately inspected; confirm it has 3 objects before insertion.
7. **Read-only Get result (13 Nov 2026):** `Get Stored Premuda Events` returned **12 rows**. 10/11 Nov TEST events remain IDs 10 and 11, but the 12 Nov TEST event key `TEST-TPLine-9401-12.11.2026-ecf20855` is **already present as ID 12**, created at `2026-11-13T13:26:53.607Z`. It was inserted after previous tests; insertion cause is not confirmed. Mixed 2-existing/1-missing scenario **not tested**.
8. **Unexpected result (13 Nov 2026):** `Find Missing Premuda Events` output gave `eventCount=3`, `existingCount=2`, `missingCount=1` and `missingEvents=[12 Nov TEST key ...ecf20855]`, even though the immediately preceding pasted Get output included that identical key as DB ID 12. Suspected stale input/execution context; not yet proven. No writes authorized.
9. **Diagnostic finding:** User pasted `Find Missing Premuda Events` INPUT tail ending with record ID 11 and no record ID 12; this explains its reported missing 12.11 TEST key. A separate prior run of `Get Stored Premuda Events` returned ID 12. Most likely stale execution context between step executions, not yet independently re-tested after refresh.
10. **Next one-node action:** Reload n8n editor, execute only original `Get Stored Premuda Events`, and confirm its fresh output contains TEST record ID 12 (`TEST-TPLine-9401-12.11.2026-ecf20855`). Then in a separate step re-execute `Find Missing Premuda Events` against current 3-event batch; expect 3 existing, 0 missing if the same new Get output is actually consumed. No Inserts or snapshot updates.
11. After resolving this input/output discrepancy, create a fresh synthetic event only if needed for a valid mixed test. Do not write to database until missing-event identification is trustworthy. Next test forced insert failure and downstream fail-closed handling, then concurrency strategy. Do not advance snapshot until all keys are durably stored and fail-closed paths are proven.

## Do not forget

- Current `Prepare Premuda Event` outputs `TEST-` keys, `approvalStatus=test` and `isSimulation=true`, but `isSimulation` is **not persisted** in the current announcements table. Prefix/status alone are insufficient protection for outward-facing actions.
- Original legacy whole-page hash + Gmail path stays disconnected. WordPress draft exists but no publishing is connected.
- Do not advance saved snapshot after an incomplete batch, or assume disappearance of notices means sailing resumed.
- Before a live run, unpin synthetic HTML, review test table rows, and safely build a fresh live baseline; first snapshot with active alert needs special handling.
- This session should focus on one n8n node at a time.
