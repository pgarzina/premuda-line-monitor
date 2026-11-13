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
- **Last checkpoint (13 November 2026):** `Find Missing Premuda Events` successfully returned `eventCount=2`, `missingCount=2`, `existingCount=0`, with both 10.11/11.11 simulated events, their TEST keys, and `isSimulation=true` retained. This was read-only; no insertion took place. Zero-missing and mixed existing/missing tests are still outstanding.

## Where to continue — next one-node test

1. The read-only `Find Missing Premuda Events` test for **2 missing** is confirmed PASS. Do not mark the combined test (2/0/mixed) complete yet.
2. Add an **IF** node named `Has Missing Premuda Events?` immediately after `Find Missing Premuda Events`.
   - Type: Number.
   - Value 1: `{{ $json.missingCount }}`
   - Operation: **is greater than**
   - Value 2: `0`
3. **Confirmed 13 November 2026:** IF True branch produced one item with `missingCount=2`, both TEST `missingEvents` and the original `eventKeys` intact. The False branch has not yet been exercised.
4. **Confirmed 13 November 2026:** `Expand Missing Premuda Events` passed. Output contained 2 individual events dated 10.11 and 11.11, with distinct TEST keys, `approvalStatus=test`, `isSimulation=true` and all expected event fields. No database insert has occurred yet.
5. **Next one-node test:** Add a Data Table **Insert** node after `Expand Missing Premuda Events`. Select `premuda_line_announcements`; explicitly map the existing columns from each input item (`eventKey`, `operator`, `line`, `status`, `announcementText`, `sourceUrl`, `approvalStatus`, `detectedAt`). The table does not currently have an `isSimulation` column, so do not implicitly map that extra input field. Keep failure handling at default stop-on-error and leave Update Snapshot/Gmail/WordPress disconnected. Execute once and inspect output/actual stored rows; **do not re-execute insert blindly** because uniqueness is not yet proven. Full-batch re-query verification is still required before snapshot advancement. The IF False branch must later also reach that verification.

## Do not forget

- Current `Prepare Premuda Event` outputs `TEST-` keys, `approvalStatus=test` and `isSimulation=true`, but `isSimulation` is **not persisted** in the current announcements table. Prefix/status alone are insufficient protection for outward-facing actions.
- Original legacy whole-page hash + Gmail path stays disconnected. WordPress draft exists but no publishing is connected.
- Do not advance saved snapshot after an incomplete batch, or assume disappearance of notices means sailing resumed.
- Before a live run, unpin synthetic HTML, review test table rows, and safely build a fresh live baseline; first snapshot with active alert needs special handling.
- This session should focus on one n8n node at a time.
