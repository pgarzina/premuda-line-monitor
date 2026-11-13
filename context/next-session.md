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

1. **13 Nov 2026 evidence:** Two new TEST events (10/11 Nov) were inserted as IDs 10 and 11 and verified from fresh DB read. The all-existing 2-event path also reached `All Premuda Events Stored?` True = 1 item. A deliberately pinned incomplete-batch mock routed the same gate False = 1 item.
2. **12 Nov record:** TEST key `TEST-TPLine-9401-12.11.2026-ecf20855` already exists as ID 12; exact insertion action was not established. A `Get Stored Premuda Events` output showed 12 rows, but a subsequent `Find Missing Premuda Events` execution used older input ending at ID 11 and gave existing=2/missing=1.
3. **Fresh read fixed mismatch:** User reloaded n8n editor, executed original `Get Stored Premuda Events`, verified ID 12 present, and re-executed `Find Missing Premuda Events`. New result: `eventCount=3`, `existingCount=3`, `missingCount=0`. This is consistent with the latest stored rows.
4. **Confirmed extraction (13 Nov 2026):** `Prepare Premuda Event` produced 4 TEST items from pinned HTML dated 10.11, 11.11, 12.11, 13.11, with stable key suffixes `2d67e0ff`, `b58b3f2`, `ecf20855`, `761768b8`; each preserves `isSimulation=true` and `approvalStatus=test`. This confirms extraction only, not deduplication of the 4-event batch.
5. **Latest batch output:** `Collect Premuda Events` reports `lineKey=TPLine-9401`, `eventCount=4`, four distinct keys for 10/11/12/13 Nov. Full `events` array was omitted in the excerpt, but `Collect` Code node should be checked for four complete objects before writes.
6. **Next single node:** Execute only read-only `Get Stored Premuda Events` (the original lookup before `Find Missing Premuda Events`). Check whether the new 13 Nov TEST key has already been inserted before assuming 3 existing / 1 missing. Then, separately, execute `Find Missing Premuda Events`; never rerun Insert or Update Snapshot blindly.
7. **Effort tracking added:** [../TIME_LOG.md](../TIME_LOG.md) contains a retrospective 10–20 h rough estimate (~15 h midpoint), explicitly not measured, and a plan to record later sessions individually.
5. Do not advance snapshot, send Gmail or publish to WordPress. After mixed test, test partial insert error, concurrency, and explicit failure handling.

## Do not forget

- Current `Prepare Premuda Event` outputs `TEST-` keys, `approvalStatus=test` and `isSimulation=true`, but `isSimulation` is **not persisted** in the current announcements table. Prefix/status alone are insufficient protection for outward-facing actions.
- Original legacy whole-page hash + Gmail path stays disconnected. WordPress draft exists but no publishing is connected.
- Do not advance saved snapshot after an incomplete batch, or assume disappearance of notices means sailing resumed.
- Before a live run, unpin synthetic HTML, review test table rows, and safely build a fresh live baseline; first snapshot with active alert needs special handling.
- This session should focus on one n8n node at a time.
