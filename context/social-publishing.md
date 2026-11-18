# Social publishing — Facebook & Instagram (18 November 2026)

> **Checkpoint:** Account/API access works for the test Instagram account; Facebook TEST Page access is visible in Graph API Explorer. **No public test post has been executed yet** and no isolated n8n social smoke-test workflow has been confirmed created. The existing main monitor has a social branch but is hard-coded to `dry_run`.

## Goal and scope

Publish **only new or materially updated TP Line 9401 cancellation/interruption notices**, and only **after Gmail approval**. Do **not** post for `NOTICE_REMOVED` or `NO_RELEVANT_CHANGE`; disappearance of an announcement does not prove sailing resumed. One reusable static image template + dynamic Croatian caption is enough for MVP. This is not a general social-media scheduler.

## Meta resources and separation

| Resource | Production | Isolated TEST |
|---|---|---|
| Facebook Page | Premuda.hr – Otok Premuda, `940640762465985` | **Premuda Monitor TEST**, `1417921358073660` |
| Instagram professional account | `@premuda.hr`, `17841480228342502` | **`@premuda.monitor.test`**, `17841459939870477` |
| Meta business portfolio | `Island Premuda \| Otok Premuda` (ID `2132768157493301`) | Same portfolio, separate business assets |
| Facebook API app | `Premuda Line Monitor` | Reuse app with TEST Page token |
| Instagram API app | `Premuda Social Publisher` | Reuse app with TEST System User token |
| n8n Bearer credential | `Meta - Premuda Facebook`; `Meta - Premuda Instagram.` | `Meta - Premuda Facebook TEST` (verify stored token); `Meta - Premuda Instagram TEST` (verified working) |

**Portfolio identity gotcha:** Another portfolio named `Premuda.hr` also exists. The connected social assets above belong to **`Island Premuda | Otok Premuda`**. When Meta says an Instagram identity cannot access Settings, switch browser/session back to the personal Facebook profile with portfolio Full control. Use separate browser profiles/incognito for Instagram authorization if needed.

### What has been verified

- Facebook Graph API Explorer with `pages_show_list`, `pages_read_engagement`, `pages_manage_posts` (and, in a troubleshooting run, `business_management`) returned both Premuda Pages in `GET /me/accounts?fields=id,name,tasks`. TEST Page includes `MANAGE` and `CREATE_CONTENT`.
- TEST Instagram is a professional account, owned in the correct portfolio and linked to the **Premuda Monitor TEST** Facebook Page.
- **Unified Login issue:** generated tokens appeared valid and correct-looking, yet `GET /me/assigned_instagram_accounts` sometimes returned `data: []`, or the production IG ID, and a direct GET on the TEST IG user failed. Repeated token generation did not reliably solve this.
- Created explicit portfolio **System User `Premuda n8n TEST`** (Employee access, ID `61596787807342`). Assigned `Premuda Social Publisher` (Full access) and `@premuda.monitor.test` (Content). A System User token stored in `Meta - Premuda Instagram TEST` **successfully returned**:
  ```json
  {"id":"17841459939870477","username":"premuda.monitor.test"}
  ```
  from `GET https://graph.facebook.com/v27.0/17841459939870477?fields=id,username`. This is a **read-only authentication check**, not an Instagram publish proof.
- For production IG, the previously verified create-media-container -> `FINISHED` status flow worked with a test photo, **without** calling `media_publish`. No real production feed post was sent.
- The tested IG image URL was `https://premuda.hr/wp-content/uploads/2026/11/20260817_195129.jpg`, **temporary** until the branded image is finalized.

### Security and token handling

Never commit access tokens, authorization responses, credentials, secrets, live n8n exports, webhook IDs, private approver addresses or logs. Tokens are managed in **n8n Credentials** and scoped to `graph.facebook.com`. Separate production/TEST credentials are mandatory; do not reuse a production token in test publishing nodes.

**Follow-up:** Three Facebook Page access tokens were inadvertently included in a chat message during Graph API Explorer troubleshooting. Treat those credentials as compromised: verify revocation/rotation for the affected Pages and replace any affected n8n credentials. The conversation does not confirm that all exposed credentials were invalidated. Do not copy the token strings into GitHub.

## Main n8n monitor — social branch (static export 18 Nov)

Current reference export: `Premuda - Line Status Monitor (5)(1).json`, **40 nodes**, exported `active:true`, 30-minute Schedule Trigger, no pins or disabled nodes. The export is a local reference **not committed to Git**.

```text
Prepare Approval Candidates -> Approve Premuda Notice (Gmail)
  -> Save Approval Decision -> Approved for Social? (true)
  -> Build Social Post [eventKey, caption, imageUrl, publishMode:'dry_run']
  -> Social Publish Enabled?
       true -> Publish FB Post [PRODUCTION Page ID/credential]
            -> Create IG Container [PRODUCTION IG ID/credential]
               -> Wait -> Check IG Container -> IG Container Ready? -> Publish IG Post
       false -> stop
```

The FB and IG nodes are **parallel children of True**, not a sequential FB->IG chain. Because `publishMode` is **hard-coded to `dry_run`**, scheduled operation must not reach either publishing branch. **Do not execute POST nodes individually:** that bypasses the IF safety gate. In the reference export, `Wait` stores `amount:20` **without an explicit unit**; set **Seconds** before testing a cloned live branch. The export may not reflect the latest published n8n version; verify the UI before claiming a deployment state.

### Remaining limitation

Event-level deduplication happens upstream in `premuda_line_announcements`; it does **not** prevent duplicate *social* posts after a partially successful FB/IG request, manual retry or uncertain network response. No post IDs / platform publication states are persisted yet. For a **single supervised smoke test**, execute only once and inspect results; before unattended social publishing, decide on minimal per-platform status tracking or manual recovery.

## Next hands-on batch — isolated publisher smoke test

1. **Confirm TEST credentials.** IG TEST is proven for read access. Verify Facebook TEST credential actually uses a current token for Page `1417921358073660` (the `me/accounts` listing is not by itself a publish test). The earlier exposed Page tokens must be revoked.
2. Create a **separate n8n workflow `Premuda Social Publisher TEST`** (manual trigger only). Reuse/copy the social nodes, NOT the production schedule, database writes, WordPress update or Gmail approval. Add an Edit Fields node containing a mock *approved* event with `eventKey` starting `TPLine-9401-`, `status:'interrupted'`, `approvalStatus:'approved'`, a clearly synthetic `announcementText`.
3. In **this TEST-only workflow**, configure `Build Social Post` with `publishMode:'live'` and prepend **`🧪 TEST — NIJE STVARNA OBAVIJEST`** to the caption. Keep production `Build Social Post` as `dry_run`.
4. Point FB to `https://graph.facebook.com/v27.0/1417921358073660/feed` and IG media/container/publish to `17841459939870477`, with the corresponding TEST credentials. Wait **20 seconds explicitly**, inspect container `FINISHED` before `media_publish`.
5. **Export/review the cloned workflow JSON before running a POST.** Redact credentials/identifiers before sharing or committing. Do not send mock notices to any production page/account.
6. Run **once**; the resulting TEST-account feed posts are public to anyone who visits those accounts (not a private Meta sandbox). Verify Facebook post ID, IG published media ID, captions and TEST marking. Do not rerun successful publish nodes without a deliberate decision.
7. After smoke test, separately clone the **full monitor** with isolated test Data Tables and fixture input to test detection -> deduplication -> Gmail approval/rejection -> social posts end to end. Never use production WordPress or data tables in that full mock flow.

**Not yet done:** isolated smoke-test workflow, any live TEST social posts, end-to-end social publication tracking, branded final image, token expiry validation for Facebook, and retry/partial-failure protection.

## References

- [Current workflow structure](workflow.md)
- [Fresh-session handoff](next-session.md)
- [Testing evidence](testing.md)
- [Priorities](../BACKLOG.md)
