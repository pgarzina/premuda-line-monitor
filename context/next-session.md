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
- **Last checkpoint:** User has not yet confirmed executing the proposed `Find Missing Premuda Events` node; no new events should be inserted as part of that read-only comparison test.

## Where to continue — next one-node test

1. Keep pinned HTML with exactly the existing saved snapshot text plus new 10.11 and 11.11 announcements. Before testing, inspect actual `premuda_line_state` contents; this note is not a live database read.
2. Add `Find Missing Premuda Events` Code node after `Get Stored Premuda Events`, or execute it if it already exists. Use Mode: Run Once for All Items.
3. Code:

```js
const batch = $('Collect Premuda Events').first().json;
const storedEvents = $input.all().map(i => i.json).filter(e => e.eventKey);
const storedKeys = new Set(storedEvents.map(e => e.eventKey));
const missingEvents = batch.events.filter(e => !storedKeys.has(e.eventKey));
const existingEvents = batch.events.filter(e => storedKeys.has(e.eventKey));
return [{
  json: {
    lineKey: batch.lineKey,
    eventCount: batch.events.length,
    missingCount: missingEvents.length,
    existingCount: existingEvents.length,
    missingEvents,
    existingEventKeys: existingEvents.map(e => e.eventKey),
    eventKeys: batch.eventKeys
  }
}];
```

4. Expected only if those keys are still absent: `eventCount=2`, `missingCount=2`, `existingCount=0`. Do not connect Gmail, WordPress, Insert or Update Snapshot yet.
5. After confirming the read-only output, implement missing-only insertion and a final **full-batch re-query verification** before advancing snapshot; test all-existing and forced-failure paths as defined in Milestone 1 of the MVP plan.

## Do not forget

- Current `Prepare Premuda Event` outputs `TEST-` keys, `approvalStatus=test` and `isSimulation=true`, but `isSimulation` is **not persisted** in the current announcements table. Prefix/status alone are insufficient protection for outward-facing actions.
- Original legacy whole-page hash + Gmail path stays disconnected. WordPress draft exists but no publishing is connected.
- Do not advance saved snapshot after an incomplete batch, or assume disappearance of notices means sailing resumed.
- Before a live run, unpin synthetic HTML, review test table rows, and safely build a fresh live baseline; first snapshot with active alert needs special handling.
- This session should focus on one n8n node at a time.
