# Next session — suggested order

**Status:** The n8n Cloud prototype detects simulated 9401 cancellation, uses Jev, deduplicates unchanged full-page inputs, sends Gmail approval and records approved/rejected status. The live page with no Premuda notice correctly follows IF false. No publishing or scheduled production monitoring is live.

1. Improve event identity/deduplication without changing full-body input to Jev. Regression test:
   - 9401 cancelled on its own → 1 event.
   - Poll again unchanged → 0 new events.
   - Add unrelated 9604 notice alongside same 9401 notice → **0 new 9401 events**.
   - Update or newly cancel a specific 9401 sailing → correct new event/version.
2. Fix hard-coded `status: cancelled` in prototype fingerprint Code node so non-cancellations aren't recorded as cancellations. Make sure Jev’s classification/route influences the stored status.
3. Ensure an empty/missing text or changing website layout triggers operator alert; fail closed.
4. Establish timestamp, date and direction extraction rules. Unclear details require review.
5. Add permanent non-publishable simulation flags (schema + enforcement); don't let old test approvals publish.
6. Capture genuine TP Line disruption samples, ideally future events + archives; compare Jev choices to expected cases.
7. Add scheduling only with quotas and failure alerts understood. Preserve source and capture timestamp.
8. Extend to Jadrolinija 401 and integrate the same event model.
9. After robust approval/freshness validation, build premuda.hr publication, then Facebook/Instagram, then investigate Viber Community.

Before any real email roll-out: disable pinned sample HTML, ensure workflow live branches work, isolate test rows, and review approval credential scopes.

**User preference:** Keep MVP deliberately simple and defer deep parsing until actual evidence says it is needed.
