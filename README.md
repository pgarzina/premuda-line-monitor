# Premuda Line Monitor (Stanje linija)

n8n Cloud workflow for notices affecting **TP Line 9401 / Premuda**. It monitors the operator's [status page](https://www.tp-line.hr/hr/stanjelinija), compares snapshots, filters out unrelated changes, persists new notices once, updates a WordPress status page and sends **Gmail approval for social-media posts**.

> **Checkpoint — 18 November 2026:** The latest supplied static export, `Premuda - Line Status Monitor (5)(1).json`, contains **40 nodes**, a **30-minute Schedule Trigger**, `active:true`, and no pinned or disabled nodes. WordPress page ID **1569** is connected for full-page replacement; its actual publication/draft state must be confirmed separately in WordPress. Facebook and Instagram publishing nodes are connected but intentionally blocked by **`publishMode:'dry_run'`**. **No live FB/IG post has been verified.** Export metadata alone does not prove the exact n8n published version.

## Start here

1. **[Next-session handoff](context/next-session.md)** — latest verified results, risks and the next grouped implementation batch.
2. **[Social publishing setup](context/social-publishing.md)** — production/TEST account separation, working Instagram System User token, Graph API checks, isolated publishing smoke test.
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

The social branch uses one fixed image URL and a Croatian caption based on the source announcement; no separate image for each status. Publishing remains **disabled** in production while an isolated TEST workflow is being prepared.

## What is verified / what remains

- **Verified:** supervised extraction/snapshot comparison, existing event-key deduplication and batch verification, Gmail approval test, separate WordPress update tests, the 30-minute schedule in latest export and correct true-only social gate wiring.
- **Meta TEST environment:** Facebook TEST Page `1417921358073660` appears in Graph API with content-management tasks. Instagram TEST `@premuda.monitor.test` / `17841459939870477` is linked to that Page. A dedicated Employee System User token **successfully read** the TEST Instagram username in n8n.
- **Not verified:** an actual public TEST Facebook or Instagram post, complete TEST detection→approval→publishing execution, publication status persistence, cross-platform failure/retry behavior, and the final branded social image.
- **Operational caveats:** review pending approvals/failed n8n executions manually; the event dedupe is not publishing idempotency. Explicitly set the Instagram Wait node's unit to **Seconds** (the export has `amount:20` without a unit). Confirm WordPress publication state and Facebook Page token expiry/rotation before any launch.

## Security / publishing rules

**Never commit raw n8n exports, Meta access tokens, webhook URLs/IDs, private email addresses or credential payloads.** Historical chat exposure of some Facebook Page tokens requires checking revocation and rotating affected credentials; no secrets belong in this repository. If publishing the repository openly, scrub all execution/account metadata first.

Keep the **production** workflow's `publishMode:'dry_run'`; run real posts **only** in a separately created TEST publishing workflow with TEST account IDs and credentials. TEST feed posts can still be publicly viewed. No mock sailings should be posted to the actual Premuda accounts.

For the next exact steps, read [context/next-session.md](context/next-session.md).
