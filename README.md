# Premuda Line Monitor (Stanje linija)

n8n Cloud workflow for notices affecting **TP Line 9401 / Premuda**. It monitors the operator's [status page](https://www.tp-line.hr/hr/stanjelinija), compares snapshots, filters out unrelated changes, persists new notices once, updates a WordPress status page and sends **Gmail approval for social-media posts**.

> **Checkpoint — 19 November 2026:** Both **Facebook and Instagram TEST publishing succeeded** on 18 November. User-supplied screenshots show a real TEST Facebook Page post with announcement text/link and an Instagram TEST profile with the Premuda photo post. This proves the basic publish calls on TEST accounts, **not** the whole TP Line detection → dedupe → Gmail approval → social pipeline. The latest supplied **production** workflow export remains `Premuda - Line Status Monitor (5)(1).json` (40 nodes, 30-minute schedule, `active:true` in export), with `publishMode:'dry_run'` blocking public production social posts. Its actual live/published n8n revision and WordPress page state were not independently checked.

## Start here

1. **[Next-session handoff](context/next-session.md)** — latest verified results, risks and the next grouped implementation batch.
2. **[Social publishing setup](context/social-publishing.md)** — production/TEST account separation, working Instagram System User token, Graph API checks, successful TEST publishing smoke test and next full-flow integration.
3. [Current workflow reference](context/workflow.md) and [flow diagram](docs/FLOW_GUIDE.md) — actual nodes/connections from the most recent supplied JSON.
4. [MVP plan](MVP_PLAN.md), [priority backlog](BACKLOG.md), [testing evidence](context/testing.md) and [decisions](context/decisions.md).
5. [Conversation chronology](context/conversation-history.md), [requirements](context/requirements.md), [fixtures](fixtures/) and [effort log](TIME_LOG.md).

## Current architecture

```text
Manual Trigger / Schedule Trigger (every 30 minutes)
  -> Get TP line status -> HTML (section.content)
  -> Get Previous Snapshot -> Compare Snapshots -> Has Page Changed?
       unchanged: stop
       changed: TypeSafe AI1 / Jev
         NO_RELEVANT_CHANGE -> Update Snapshot
         NEEDS_REVIEW -> error / manual review
         NOTICE_REMOVED -> Build WordPress Content -> Update a page -> Update Snapshot
         CANCELLATION_ADDED_OR_UPDATED
           -> Prepare Premuda Event -> dedupe, insert missing, verify batch
           -> Snapshot Update Guard -> Safe to Update Snapshot?
               false -> visible error
               true  -> Build WordPress Content -> Update a page -> Update Snapshot
                     -> Prepare Approval Candidates -> Gmail Approve/Reject
                        -> Save Approval Decision -> Approved for Social?
                          true -> Build Social Post (dry_run)
                               -> Social Publish Enabled?
                                  false -> stop
                                  true -> Facebook and Instagram API branches
```

WordPress content is constructed from the **current captured TP Line scrape**, not historical announcement rows. For new/updated interruptions and notice removal, it replaces the relevant status content; it does not infer restored sailings. Only *new/updated confirmed interruption notices* are eligible for Gmail/social approval.

The social branch uses one fixed image URL and a Croatian caption based on the source announcement; no separate image for each status. Publishing remains **disabled** in the production workflow; the separate TEST publishing flow has now posted successfully to both TEST accounts.

## What is verified / what remains

- **Verified:** supervised extraction/snapshot comparison, existing event-key deduplication and batch verification, Gmail approval test, separate WordPress update tests, the 30-minute schedule in latest export and correct true-only social gate wiring.
- **Meta TEST smoke test — PASSED (18 Nov):** Facebook TEST Page `1417921358073660` published a clearly labelled fake notice with link/hashtags; Instagram TEST `@premuda.monitor.test` / `17841459939870477` displayed the Premuda photo post. These were observed in user-supplied screenshots. The Instagram caption itself was not visible in the profile-grid screenshot.
- **Not verified:** the complete TEST detection→dedupe→Gmail approval→publishing execution, per-platform published-ID persistence, safe retry/partial-failure behavior, final branded image, and production social publishing.
- **Operational caveats:** review pending approvals/failed n8n executions manually; the event dedupe is not publishing idempotency. Explicitly set the Instagram Wait node's unit to **Seconds** (the export has `amount:20` without a unit). Confirm WordPress publication state and Facebook Page token expiry/rotation before any launch.

## Security / publishing rules

**Never commit raw n8n exports, Meta access tokens, webhook URLs/IDs, private email addresses or credential payloads.** Historical chat exposure of some Facebook Page tokens requires checking revocation and rotating affected credentials; no secrets belong in this repository. If publishing the repository openly, scrub all execution/account metadata first.

Keep the **production** workflow's `publishMode:'dry_run'`; run TEST posts **only** through the isolated TEST publishing workflow with TEST account IDs and credentials. TEST feed posts can still be publicly viewed. No mock sailings should be posted to the actual Premuda accounts.

For the next exact steps, read [context/next-session.md](context/next-session.md).
