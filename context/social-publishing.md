# Social publishing — production checkpoint 20 December 2026

**Current:** production Story branches connected behind `PROD - Publishing Guard`; separate TEST branches retained disconnected, internally wired. No feed nodes, no Gmail, no publishMode switch. No pinned data. Owner confirmed first genuine production FB/IG Stories after credential repair and retry on Dec 20.

Approval: regular Telegram Send and Wait (60 min), or early Telegram manual review (20 min) for NEEDS_REVIEW (e.g. possible interruption); reuse manualReviewApproved in Save Approval Decision, then Approved for Social? true only. Story builder passes full announcementText as storyText, for interrupted and possible_interruption. Shared template points to official TP Line status site; WP media upload uses premuda-story.png. Guard checks known simulation markers (not a general dry run). FB production: /photos with published=false -> /photo_stories with returned photo_id. IG production: /media with media_type=STORIES -> Wait amount 20 -> GET container status_code -> FINISHED -> /media_publish with creation_id.

## Credential recovery verified (20 Dec)

- Failed execution #1148: `PROD Upload FB Story Photo` returned HTTP 401, OAuthException code 190, subcode 467, session invalid because user logged out. WP/snapshot already updated; neither Facebook Story nor Instagram branch had published. This was an invalid Facebook token, not a Telegram logic failure.
- Existing Meta System User `Premuda n8n TEST` has TEST Page/IG and Premuda Social Publisher app only. Keep it unchanged. Created separate employee system user `Premuda n8n PROD` and assigned production Page/IG and app with content access. Generated token from app with Page and IG permissions (pages_show_list, pages_read_engagement, pages_manage_posts, instagram_basic, instagram_content_publish). Never expiration recommended if offered; actual setting not inspected. Non-expiring tokens can still be revoked; restrict scope/assets and store securely.
- In Graph API Explorer, use the system user token for GET `me/accounts?fields=id,name,access_token`. Select the production Facebook Page, copy only its Page access token to the n8n `Meta - Premuda Facebook` bearer credential. Both FB Story requests share it. The system user token and Page token are different; do not commit or share either. Existing production Instagram credential was not changed; it worked after FB recovery.
- Before any retry: inspect the execution, current official source, WP/snapshot and whether each destination actually published. If needed, use read-only GET with the corresponding bearer credential: FB ?fields=id,name; IG ?fields=id,username. Read access is not proof of publish permission. Never republish an already-successful destination.
- Dec 20: with neither social branch published and snapshot already saved, selected failed execution -> curved arrow -> **Retry with current version**. This reused prior execution data; owner confirmed both real Stories. Do not reset snapshot or simply rerun from Schedule Trigger because unchanged/dedupe may stop. Partial-publication recovery and IG-specific token renewal not tested in this session.
- Relevant references: [Meta system user API calls](https://developers.facebook.com/docs/business-management-apis/system-users/guides/api-calls/), [Meta error codes](https://developers.facebook.com/docs/graph-api/guides/error-handling/), [n8n failed execution retry](https://docs.n8n.io/workflows/executions/single-workflow-executions/).

Keep secrets/recipient IDs out of docs and raw exports out of GitHub. See [handoff](next-session.md).

---

## Historical notes (superseded by current checkpoint)

# Social publishing — Facebook & Instagram

**Current checkpoint (26 Nov 2026):** User reported a successful supervised **main-flow E2E** with WordPress status update and published **Facebook + Instagram TEST Stories**. Stories-only replaces the previously tested feed-post approach. **No post-success n8n JSON was supplied**; inspect the live canvas before further changes. All older feed-post notes below are historical unless explicitly referenced.

## Implemented Stories-only TEST path — 26 November

- Keep existing approval/monitoring semantics: TP Line **9401 new/updated interruption** → one human approval → render source notice inside image → post to TEST FB and IG Stories. `NOTICE_REMOVED`, `NO_RELEVANT_CHANGE`, `NEEDS_REVIEW` must never post a Story; missing notice does not prove resumed service.
- User explicitly rejected a static image redirect: **the complete notice must be legible in the Story**. A reusable **blank white-panel 9:16 image** with branding and the user's Premuda aerial photo is a background, **not** the finished Story. n8n `Build Social Post.storyText` copies full `announcementText`, `Get Story Template` fetches that blank background, `Render Story Image` overlays text with Edit Image, `Upload Story Media` uploads the rendered file to WP Media Library, returning public `source_url`.
- TEST Facebook: use Page `1417921358073660` with `Meta - Premuda Facebook TEST`: `POST /{page-id}/photos` using dynamically uploaded `source_url` and `published=false`, then `POST /{page-id}/photo_stories` with the returned `photo_id`.
- TEST Instagram: use Business IG `17841459939870477` with `Meta - Premuda Instagram TEST`: `POST /{ig-id}/media` with `media_type=STORIES` and dynamically uploaded `image_url`, wait/check container `FINISHED`, then `POST /{ig-id}/media_publish` with `creation_id`.
- Test result: **user observed Stories on both TEST accounts and WordPress updated**. This does not prove exactly-once, retries, visual long-text fit, or final production publishing readiness.
- User removed `Social Publish Enabled?` and `publishMode`; these are **not current safety gates**. Gmail approval is still in place and connected publishers must stay TEST-only until go-live signoff. Do not assume old `dry_run` instructions below reflect latest settings.
- As of the earlier 26 Nov export, old disconnected **production feed** nodes and possible stale helpers still existed. Final post-success connections, rendered-media output and image encoding need a fresh sanitized n8n export or UI inspection.
- **Next:** swap Gmail approval for Telegram with rollback, run deep TEST regressions, clean obsolete nodes, and only then deliberately replace TEST credentials/IDs with real pages. Keep media uploads and published Story IDs under observation to prevent duplicates on partial failures.

## Historical checkpoints, research and feed-post implementation notes

**Historical checkpoint (22 Nov 2026):** complete n8n **Execute workflow** from mock source through event persistence, WordPress page update, Gmail approval, **TEST Facebook feed** and **TEST Instagram feed** succeeded. On 22 Nov, the user also unpinned HTML and reported a successful end-to-end run using a real TP Line notice. Older 19 Nov sections below describe pre-E2E smoke tests and must not be mistaken for the present state. Current n8n JSON after the test has not been exported.

## Live-tested operation — preserve

- FB TEST Page `1417921358073660`, `Publish FB Post1` uses n8n `Meta - Premuda Facebook TEST` and a **Page-type** Access Token from `GET /me/accounts?fields=id,name,access_token`. To refresh: generate System User token in app **Premuda Social Publisher** with `pages_manage_posts`, `pages_read_engagement`, `pages_show_list`; query /me/accounts; copy the TEST Page's `data[0].access_token` into the TEST Facebook credential. The System User token itself is **not** the Page token. PAGE tasks include `CREATE_CONTENT` and `MANAGE`. Current token works for TEST publishing; expiry/rotation remains a later operational verification.
- IG TEST account `17841459939870477`, n8n `Meta - Premuda Instagram TEST`, `Create IG Container1` → wait/readiness → `Publish IG Post1`. The user saw the actual new IG feed post.
- Both platform nodes are sibling branches from `Social Publish Enabled?` (True); executing **one node** (FB) **does not run** its sibling IG branch or the independent WP branch. E2E = **Execute workflow** on canvas. If the social event already exists in `premuda_line_announcements`, `Prepare Approval Candidates` may intentionally return nothing; upstream event dedupe does not retry a failed single-platform publish.
- Mock notices must say TEST/SIMULACIJA, TEST social posts are publicly accessible, and actual Premuda FB/IG accounts must not receive mock output. Keep `NOTICE_REMOVED` WP-only and retain Gmail approval.
- Source output is `HTML` `pageText`. The test page used to validate WP is page ID `1569` and is publicly reachable by direct URL, even if absent from navigation.

## Historical research — can we publish a feed post AND a Story automatically? (superseded by Stories-only)

**Yes, but as separate API publishing operations; not a single “also share this feed post to Story” flag in the Graph API.** App UI and Meta Business Suite may offer sharing or cross-posting choices, but those controls do not imply an equivalent feed-publish API parameter. Treat feed and Story as **distinct outputs** in n8n, with independent success/failure handling. `No automatic Stories nodes have been added.`

| Platform | Supported approach | Important constraint |
|---|---|---|
| **Instagram Business** | Create a new media container `POST /{ig-user-id}/media` with `media_type=STORIES` and `image_url` (or `video_url`), then `POST /{ig-user-id}/media_publish` with the Story container's `creation_id`. | Stories via Facebook Login publishing API are **Business-only** (not Creator/personal); check TEST/prod account type. An IG feed post container cannot simply be reused as a Story. Story-specific layout should encode headline/dates visibly in the image; do not rely on feed caption/stickers/links. |
| **Facebook Page** | For a **photo Story**, `POST /{page-id}/photos` with `published=false` and image URL, then `POST /{page-id}/photo_stories` with the resulting `photo_id`. For video, use `/{page-id}/video_stories` upload phases. | Use Page Access Token and publishing tasks/scopes; Story asset needs its **own unpublished photo** (not the already published feed photo ID). No simple supported API flag makes an existing `/{page-id}/feed` post automatically appear as a Page Story. |

**Recommendation:** *After* the three remaining core tests, if Stories are wanted, branch after the **same Gmail approval** and publish (1) FB feed, (2) IG feed, (3) FB photo Story and (4) IG Story. Start on TEST pages with a **single 9:16 story artwork** for both, showing “Stanje linije 9401”, explicit disruption details and **premuda.hr/stanje-linija/**; captions/link stickers may not be supported through the automated Story APIs. Don't automatically repost every trivial update or bypass manual approval. Assess per-destination errors before production rollout.

Useful references: Meta Instagram API publishing (https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api), Facebook Page photos (https://developers.facebook.com/docs/graph-api/reference/page/photos/), Facebook Page Feed (https://developers.facebook.com/docs/graph-api/reference/page/feed/), and Facebook Story technical explanation (https://easycoexistence.com/docs/facebook/stories-api).

---

## Prior documentation — 19 November 2026 and earlier (historical)

**Latest checkpoint:** 19 November 2026. **TEST Facebook and TEST Instagram posts successfully published on 18 November 2026.** The user showed the resulting posts in each TEST account. **The full TP Line detection→Gmail approval→social flow is not yet tested end to end.**

## Publishing policy

- **Only** new or materially updated TP Line 9401 interruption/cancellation notices get proposed as social posts, **after Gmail approval**.
- **Do not social-post** `NOTICE_REMOVED`, `NO_RELEVANT_CHANGE` or `NEEDS_REVIEW`; disappearance of an operator notice is not confirmation of service restoration.
- **One generic static image** with the notice details in a dynamic Croatian caption for both channels. Temporary photo until the final branded notice template is ready.
- Keep the **production** `Build Social Post.publishMode:'dry_run'` until full E2E testing and a deliberate launch decision. The test workflow is separate.

## TEST vs production account map

| Resource | TEST | Production |
|---|---|---|
| Facebook Page | **Premuda Monitor TEST**, `1417921358073660` | Premuda.hr – Otok Premuda, `940640762465985` |
| Instagram | **@premuda.monitor.test**, `17841459939870477` | @premuda.hr, `17841480228342502` |
| Business portfolio | `Island Premuda \| Otok Premuda`, ID `2132768157493301` | Same portfolio, different assets |
| FB Meta app | `Premuda Line Monitor` | Same app |
| IG Meta app | `Premuda Social Publisher` | Same app |
| n8n Facebook credential | `Meta - Premuda Facebook TEST` | `Meta - Premuda Facebook` |
| n8n Instagram credential | `Meta - Premuda Instagram TEST` | `Meta - Premuda Instagram.` |

**Account distinction:** a *second* business portfolio named `Premuda.hr` exists; it is NOT the one containing the above assets. Open Meta Business Settings using the personal Facebook profile with full portfolio control, not the Instagram identity. Browser sessions can confuse authorization.

### Successful publishing evidence — 18 Nov

1. **Instagram**: TEST profile `@premuda.monitor.test` visibly contains a new Premuda aerial/harbour photo in the grid. User confirmed that the post was published. The screenshot did not display the IG caption or Meta API media ID, so these specific details are not independently evidenced by the image.
2. **Facebook**: TEST Page **Premuda Monitor TEST** visibly contains a new public post with heading `TEST - OBAVIJEST O PLOVIDBI – LINIJA 9401`, text `TEST – NIJE STVARNA OBAVIJEST. Provjera automatske objave na testnim društvenim mrežama.`, the actual `https://premuda.hr/stanje-linija/` link and hashtags. The Facebook link preview shows a large blank image area; cosmetic improvement candidate, not a publish failure.
3. **Facebook login error along the way:** first `Publish FB Post` attempt returned `Authorization failed ... session is invalid because the user logged out`, though POST URL `https://graph.facebook.com/v27.0/1417921358073660/feed` was correct. Subsequent screenshots confirm posting succeeded. The exact credential refresh/rotation, expiration and publish response body have not been supplied, so **do not assert a permanent FB token**.
4. TEST social smoke test therefore **PASS** for both channels. **Not proof** that the main monitor's Jev, event storage, deduplication, Gmail approval, WordPress update and publication all executed in one end-to-end run.

### Authentication history (don't repeat unless broken)

- The FB TEST Page appeared in Graph API Explorer `/me/accounts?fields=id,name,tasks` with `MANAGE` and `CREATE_CONTENT`.
- Instagram TEST account is a professional account, owned by the correct portfolio and linked to the TEST Facebook Page.
- Instagram Unified Login often yielded valid-looking but unusable tokens: `GET /me/assigned_instagram_accounts` gave `data:[]` or the production IG user; direct TEST user GET initially failed.
- Resolved using **Employee System User `Premuda n8n TEST`**, ID `61596787807342`, assigned `Premuda Social Publisher` app access and `@premuda.monitor.test` Content access. Its token in `Meta - Premuda Instagram TEST` successfully retrieved `{"id":"17841459939870477","username":"premuda.monitor.test"}` via `GET /v27.0/17841459939870477?fields=id,username`; TEST post subsequently appeared.
- Production Instagram earlier passed `POST /17841480228342502/media` → container status `FINISHED` **without** `media_publish`. No production test feed post was intentionally made.

## Main n8n monitor — 18 Nov static export

Most recent reviewed production export: `Premuda - Line Status Monitor (5)(1).json`, **40 nodes**, one 30-minute schedule, exported `active:true`, no pins or disabled nodes. **No newer main-monitor export has been reviewed.**

```text
Event detection / existing dedupe / batch verification
  -> WP mirror + new-event Gmail approval
  -> Save Approval Decision -> Approved for Social?
  -> Build Social Post [eventKey, caption, temporary imageUrl, publishMode='dry_run']
  -> Social Publish Enabled?
       False -> STOP (no publishing)
       True  -> Publish FB Post (production Page)
       True  -> Create IG Container (production IG)
                   -> Wait -> Check IG Container
                   -> IG Container Ready? (FINISHED) -> Publish IG Post
```

FB/IG branches are **parallel** from the True IF output, not a sequential FB→IG chain. **Never manually execute the production POST nodes**; individual node execution bypasses the dry-run gate. Latest main export's `Wait` node records `amount:20` without unit; explicitly set to **Seconds** when production social activation is planned. We have not inspected an exported TEST workflow; its exact wait setting is unknown.

### Technical configuration to preserve

- TEST FB: `POST https://graph.facebook.com/v27.0/1417921358073660/feed`, page Bearer credential `Meta - Premuda Facebook TEST`, body `message` and link to status page.
- TEST IG: `POST https://graph.facebook.com/v27.0/17841459939870477/media` (form-urlencoded `image_url`, `caption`), status check `GET /{container-id}?fields=status_code` until `FINISHED`, then `POST https://graph.facebook.com/v27.0/17841459939870477/media_publish` with `creation_id`. All IG requests use `Meta - Premuda Instagram TEST`.
- Temporary image used during smoke test: `https://premuda.hr/wp-content/uploads/2026/11/20260817_195129.jpg`.
- The user's workflow/test screenshot, not an exported TEST workflow JSON, establishes that publishing succeeded. Request an export for any exact-node review.

## Next — full end-to-end TEST monitor (NOT smoke test again)

1. Export/review **current successful TEST publisher workflow** for exact nodes/credentials/WAIT; do not rerun already successful POST calls just for inspection.
2. Duplicate the main **TP Line monitor** separately, with **Manual Trigger + mock TP Line HTML**, isolated TEST snapshot/event Data Tables, Gmail approval, TEST publishing IDs and credentials, **no live schedule** and **no production WordPress page writes**. Use a separate WP test/draft page if WP simulation matters.
3. Test new interruption (approve), changed interruption (approve), no change, unrelated route, repeated notice, rejected approval, and `NOTICE_REMOVED` (no social post) **without double-publishing successful test events**.
4. Decide minimal per-platform publish-state tracking or explicit supervised recovery for one platform success + one failure. Existing event-key dedupe does **not** give exactly-once FB/IG delivery on manual retries or timeouts. Delayed approvals also require a source-freshness decision.
5. Replace temporary photo with **one** branded generic notice image and validate final captions/preview before enabling public social output.

## Security and operating constraints

- During prior Graph API troubleshooting, **three complete Facebook Page access tokens appeared in chat**. Consider them exposed; confirm revocation/rotation for affected Pages and any affected n8n credentials. Not verified as resolved.
- Secrets stay in n8n Credentials. Never paste tokens into GitHub, docs, screenshots or chat. Do not commit raw n8n exports containing credential/account/webhook metadata. Avoid making a public repository before sanitizing.
- TEST account posts are **publicly viewable** even with zero followers; use unmistakably TEST-labelled synthetic notices.
- Continue from [next-session.md](next-session.md), [workflow.md](workflow.md) and [testing.md](testing.md). Work in **consolidated batches** and avoid rebuilding already working authentication.
