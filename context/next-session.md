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

Older in-depth handoffs have been moved to [the 17 November and earlier archive](next-session-archive-2026-11-17.md). The archive preserves historical steps and should not override the current checkpoint.
