# Project conversation chronology — 20 December 2026

## December 20 — First live warning review and production publication

- Owner reported NEEDS_REVIEW error (page hash 8f6040b, no snapshot update) on genuine 9401 possible interruption, requested Telegram review and approved continuation.
- Added review Telegram/IF, status in extractor and classifier, code acceptance and manualReviewApproved flag; avoided duplicate prompt. Final export reviewed twice; both status arrays and IF true/false wiring corrected, expressions locally tested. Manual review remains bounded by deterministic notice validation.
- Executed real workflow; snapshot updated; FB Story upload got 401 OAuthException 190/467. IG branch had not executed. Existing Meta system user had only TEST assets; owner created Premuda n8n PROD, generated token and retrieved production Page token, refreshed FB credential. Retried failed execution #1148 with current version. Owner: “success! both IG and FB posts are up!”
- No live workflow change after successful retry. Leave monitor running every 30 minutes. Wrap-up documentation refreshed, [next-session handoff](next-session.md) authoritative. No credentials committed.

---

## Previous chronology (13 December checkpoint and historical sessions)

# Conversation chronology — 26 November–13 December 2026 update

- Implemented Telegram bot approval in main n8n flow; approve/reject/timeout verified; user ran additional tests and confirmed they worked.
- Replaced Story template destination with official TP Line status URL. Removed Gmail and legacy feed nodes; duplicated TEST Story branches instead of replacing them, preserving troubleshooting workflow. Configured production IDs/credentials. Simplified Build Social Post and filename; added multiple-candidate guard. Owner cleaned simulated announcement rows and retained snapshot.
- On 13 Dec resumed after break; owner requested minimum changes and no overengineering. GPT-5-mini deprecated error -> changed OpenAI model to gpt-6.1-terra. Live NOTICE_REMOVED run updated WP, second run unchanged. Owner skipped read-only Meta checks, connected PROD guard and branches, enabled schedule, published. Final export reviewed; active:true, 30 min cadence, Europe/Zagreb, no pins, TEST and manual trigger disconnected. Production first real Story and first scheduled run not yet observed.
- Session wrapped up with repo documentation refresh. Resume from [next-session.md](next-session.md).

---

## Historical chronology

# Project conversation chronology (reconstructed)

## November 23–26, 2026 — Story-only pivot and successful TEST E2E

- After reconsidering permanent feed posts for short-lived ferry cancellations, user decided **Facebook and Instagram Stories only**. One Story must show all important source details; a static "visit website" CTA was rejected.
- Kept the current/main n8n workflow (user explicitly rejected creating a separate flow), Gmail approval, event-key deduplication and WP page synchronization. Switched TEST Facebook to Page unpublished-photo upload + `photo_stories`; switched TEST Instagram to `media_type=STORIES` + container check + `media_publish`. The existing TEST Meta credentials/IDs were preserved.
- Designed several 9:16 Premuda/9401 templates. Final concept: one large **blank white text area** and an aerial-photo background provided by the user. In n8n, `Build Social Post` passes original notice via `storyText`; `Get Story Template` retrieves blank image; `Render Story Image` overlays full text; `Upload Story Media` makes the generated image publicly available via WordPress for both Meta Story APIs.
- Debugged Edit Image text placement by rendering `TEST POSITION` at top-left to establish coordinate origin. Simplified away separate headline/date/route/time fields: prefer the full TP Line notice without invented formatting.
- In the last inspected 26 Nov n8n export, Gmail approval and approved-social gating persisted, but TEST Story publishing paths were not yet joined to the image-media upload; `HTML` contained a synthetic 27 Nov interruption and schedule was disabled. User subsequently connected the image upload/Story nodes, removed `Social Publish Enabled?` and `publishMode`, and manually ran the whole main flow.
- **26 Nov milestone:** user: “ok i got stories posted on both IG and FB, WP updated as well.” This confirms one **supervised TEST Stories-only end-to-end success** (WordPress + both TEST social Stories), but not a regression matrix, retry/idempotency, long-text visual check or production publication. Final post-success n8n JSON has not been provided.
- Next session explicitly requested: replace email approval with **Telegram** (Gmail rollback until verified), conduct thorough tests, remove unnecessary nodes, and **only afterward replace TEST social nodes/credentials with real ones**. Keep source mock pins and WP snapshot contamination risks in mind.

---

## November 20–22, 2026 — Full social integration, token fix, live-source E2E

- TEST Facebook's old bearer token expired. Meta returned missing `pages_read_engagement` and `(#200)` posting permission errors. In `Premuda Social Publisher`, enabled `pages_manage_posts`, `pages_read_engagement`, `pages_show_list` for testing; System User `Premuda n8n TEST` with TEST Page `CREATE_CONTENT` queried `/me/accounts?fields=id,name,access_token`. A separate **Page-type** token for TEST Page `1417921358073660` was verified with Access Token Debugger and used in `Meta - Premuda Facebook TEST`. TEST Facebook publishing then worked.
- Continued with pinned `HTML` node output `[{"pageText":"STANJE LINIJA..."}]`. Synthetic 21 Nov 9401 interruption expected-resumption times 14:00, 16:00, 18:30 exercised versioning. An existing event key `TPLine-9401-21.11.2026-2c21cc57` correctly returned `missingCount:0`.
- When user clicked **Execute step** on `Publish FB Post1`, upstream FB successfully posted, but `Build WordPress Content` and `Create IG Container1` stayed unexecuted: **scoped individual node run**, not demonstrated routing/code defects.
- User next used main-canvas **Execute workflow** with a new synthetic 23 Nov notice and reported WordPress status page updated and new TEST FB/IG feed posts, after Gmail approval. **First full supervised mock-source E2E PASS.**
- On 22 Nov, user learned an actual new TP Line notice had arrived in old workflow, unpinned new workflow's `HTML`, executed on official operator source and confirmed *everything worked as expected*; **live-source E2E PASS (user-reported)**.
- Three untested next scenarios: unchanged notice, `NOTICE_REMOVED` (WordPress only), new interruption after removal (one approved post). User will manually update existing IG/FB posts. Looked into automated Stories on both platforms: feasible via separate Story API calls, not a one-flag feed-post share; parked as optional.
- No latest post-test n8n export has been provided. Security: never commit raw tokens or unsanitized workflow JSON.

---

## Earlier chronological notes

This is an operational summary of work completed together, **not a verbatim export** of the private chat.

## November 3, 2026 — Idea and scope
- Strong bura disrupted ferries and catamarans connecting Premuda and Zadar. Proposed n8n to check Jadrolinija and TP Line for cancellations and post to premuda.hr, Instagram, Facebook and Viber.
- User selected Viber **Community**, n8n **Cloud**, **cancellations + delays + changes + resumptions**, and **manual approval first, then reliable automatic publishing**.
- Identified TP Line status page `https://www.tp-line.hr/hr/stanjelinija`, Jadrolinija traffic status page, optional HAK cross-check.
- Proposed a WordPress status page in the future and ~30-minute polling to manage cloud execution quotas.

## November 3–4 — Fetch and first tests
- n8n HTTP Request fetched TP Line HTML into JSON property `data`.
- HTML Extract HTML Content was configured with source JSON `data`, CSS selector `body`, return Text, key `pageText`.
- Initial output contained page header and "Ako nema objavljenih obavijesti, sve linije trenutno plove prema redu plovidbe i nema očekivanih prekida." No relevant disruption in that response.
- IF `pageText` contains `9401`: false on live normal page; true when HTML output pinned to simulated `TEST - SIMULIRANA OBAVIJEST. ... Dana 03.11.2026. ... u prekidu ... 9401 ... Premuda`.
- First Code prototype classified cancellation, extracted affectedDate `2026-11-03`, and marked simulation.

## November 4 — Jev and Data Table
- Explored n8n TypeSafe AI / Jev "Route item by System One question"; user reported it working on complete page body. Initial confidence observed 0.93 with suggested low-confidence fallback 0.90.
- Created Data Table `premuda_line_announcements`, with eventKey, operator, line, status, announcementText, sourceUrl, approvalStatus, detectedAt.
- Generate eventKey Code used a normalized whole-page hash. First key for original test was `TPLine-9401-2026-11-03-598de3a3`.
- `If Row Does Not Exist` + `Insert Row` demonstrated only one row after repeated runs.
- One issue: auto mapping attempted to insert `isSimulation` (unknown column); fixed by omitting it from Code output.
- User learned that equals is implicit within the Data Table lookup operation.

## November 4 — Email approval
- Gmail Send and Wait for Approval delivered test emails and returned approved=true with respondedAt. Later reject also updated the Data Table.
- Data Table Update Row condition references `Generate eventKey` node; initially node name didn't match and caused "Referenced node doesn't exist".
- Switching the fixture from TEST to TEST 3 seemed to still dedupe until inspecting `Generate eventKey` showed old original TEST text: the HTML pinned data hadn't really been changed/used. Corrected and email was sent.
- Another issue: copied expression contained literal "Copy", resulting in `approved Copy`; user removed it, leaving correct approval statuses.
- End-to-end simulated flow verified: detection → classifier → duplicate check → insert → approve/reject email → status update.

## November 4–6 — Operational design refinement
- Added IF before Jev: `pageText` contains `Premuda` **OR** `9401`; normal page goes false and skips Jev.
- Investigated Wayback Machine for historical TP Line notices. User recovered snapshot from **April 14, 2026** showing three unrelated route cancellations (842, 9604, 9608) as separate `h3` blocks inside `#slinija-items`.
- User checked Chrome Network and confirmed live announcements are in the initial HTML, with no separate status API used.
- Considered per-notice CSS extraction and date-based splitting, but user preferred a leaner solution: HTML extract entire body text → IF Premuda or 9401 → Jev classify full text; refine only if actual problems arise.
- User spotted an important full-page hashing problem: 9401 cancelled, then an unrelated 9604 cancellation appears, changing the whole-page eventKey and potentially sending duplicate approval email. Logged as pre-production blocker, with proposed incident identity distinct from page version.

## Current state
- Working **manual tests** for expected branches, Jev, deduping identical page content, approval and rejection.
- No automatic polling or public publishing has been enabled.
- Source credentials and n8n project/workflow exports have **not** been committed.
- Next priority: robust per-incident identity without overcomplicating full-page extraction.

## November 12–17, 2026 — Supervised pilot and latest export audit

- Replaced fragile parallel existence-check attempts with a batch-oriented event model: collect notice events, find missing keys, insert only missing, re-read table, verify all expected unique keys, then conditionally checkpoint the source snapshot.
- Consolidated the real source processing around `section.content` extraction, existing baseline requirement, Jev `RELEVANT_CHANGE / NO_RELEVANT_CHANGE / NEEDS_REVIEW`, individual notice hashing and fail-closed handling of non-interruption phrases.
- Tested a single synthetic Gmail approval from a real persisted `pending` event; the exact matching Data Table row was updated. Initially `approvalStatus` contained surrounding newlines; expression formatting was corrected, and the exact `approved` IF True and earlier WordPress HTML builder were tested.
- Separately executed the native WordPress update node against page 1569; content was written successfully while the page remained **Draft**. Removed temporary test record/pins and restored workflow connections by user report.
- Re-synchronized the baseline from TP Line's live `section.content` after it changed compared with an older November 13 snapshot; subsequent comparison returned `unchanged`.
- User explicitly chose **full WordPress-page replacement using one approved relevant notice from the original TP Line scrape**, rather than append-to-WP HTML or aggregation of historical Data Table rows. The builder requires an exact single-line match and supports only confirmed interruptions; no current-source recheck after email approval.
- Activated 30-minute scheduling for supervised draft-only pilot. User confirmed an execution **started by Schedule Trigger** and finished `Has Page Changed? → false`. No Gmail or WP update on that no-change execution.
- Reviewed latest uploaded `Premuda - Line Status Monitor(2).json` on **17 Nov 2026**: 30 nodes (including sticky), manual/scheduled triggers both connected, all nodes enabled, no pinData, WordPress node enabled, timezone Europe/Zagreb. Export has `active:false` even though user observed a scheduled execution; it still has a stray empty schedule interval. This requires UI verification, not speculation.
- **Still unverified:** one real newly detected 9401 interruption passing through the **latest** full chain, including Gmail wait/resume, snapshot-matching builder, and WordPress draft. Keep the page unpublished. Email failure handling remains manual; optional error-alert workflow deferred by user to avoid overengineering.

**Current operational handoff:** [next-session.md](next-session.md). This newer section **supersedes** the earlier “Current state” entry in this chronology (historical as of 6 Nov).

## November 18, 2026 — Social publishing integration and TEST Meta assets

- Reviewed latest user-provided `Premuda - Line Status Monitor (5)(1).json`: **40 nodes**, 30-minute schedule, exported `active:true`, official TP Line fetch for both triggers, no pinned/disabled nodes. `TypeSafe AI1` routes `CANCELLATION_ADDED_OR_UPDATED`, `NOTICE_REMOVED`, `NO_RELEVANT_CHANGE`, `NEEDS_REVIEW`. WP builder replaces current 9401/Premuda notices in page ID 1569; Gmail approves *social* publication. User wants no social post for removed notices and no redundant dedupe nodes.
- Added `Build Social Post` with eventKey, Croatian caption, source link, fixed temporary Premuda JPEG and `publishMode:'dry_run'`. `Social Publish Enabled?` True branches to Facebook Page post and Instagram container → Wait → status → `media_publish`; false unconnected. Corrected initially unsafe branch (Instagram had been connected to False). All IG HTTP credentials present after update. The Wait interval in latest export is `amount:20` **without an explicit unit**, requiring a later explicit Seconds setting.
- The production IG account (`@premuda.hr`, `17841480228342502`) was already authenticated via Meta and a media container had been created and reached `FINISHED`; no actual `media_publish` was run because user did not want a public test post on a real account.
- Set up separate **Premuda Monitor TEST** Facebook Page (`1417921358073660`) and Instagram professional `@premuda.monitor.test` (`17841459939870477`), linked within `Island Premuda | Otok Premuda` business portfolio (ID `2132768157493301`). Facebook Graph API Explorer eventually listed both actual Premuda Page and TEST Page with `CREATE_CONTENT` access after business/Page authorization adjustments.
- Discovered browser/identity confusion: `Premuda.hr` was another portfolio; Instagram login profile did not have Settings access, while personal Facebook profile had Full control in `Island Premuda`. User returned to correct portfolio.
- Repeated Instagram Unified Login token generation for the TEST IG account yielded `data:[]` from `/me/assigned_instagram_accounts` or unexpectedly returned the production IG ID; direct test IG lookup failed.
- Created explicit Employee **Premuda n8n TEST** system user (ID `61596787807342`) with TEST IG Content and `Premuda Social Publisher` app access. System User token in `Meta - Premuda Instagram TEST` **successfully** read `id=17841459939870477, username=premuda.monitor.test` from direct Graph API. No published TEST posts yet.
- During Facebook Explorer troubleshooting, three other Page Access Tokens were pasted into chat; user was advised to invalidate/rotate. **Completion of rotation is not confirmed**. GitHub docs deliberately contain none of the token values.
- Next plan: separate manually triggered `Premuda Social Publisher TEST` workflow, mock approved event with obvious TEST caption, use TEST credentials/IDs, verify exported configuration **before** real posting to TEST feeds; then separate full E2E mock monitor with isolated Data Tables and no production WordPress writes.

**Fresh handoff:** [next-session.md](next-session.md), [social publishing](social-publishing.md).

## November 18–19, 2026 — Social publishing TEST smoke test passed

- In a separate TEST publishing attempt, `Publish FB Post` first failed with `Authorization failed — Error validating access token: The session is invalid because the user logged out`. The configured URL was the correct TEST endpoint: `https://graph.facebook.com/v27.0/1417921358073660/feed`. The exact token-refresh action was not documented.
- After resolving the Facebook credentials, the user supplied screenshots of **both published TEST posts**: (1) Facebook **Premuda Monitor TEST** shows a clearly fake TP Line 9401 notice, the source status URL, and hashtags; Facebook preview has a large empty image area, cosmetic only. (2) Instagram **@premuda.monitor.test** shows a Premuda aerial/harbour photo post on the profile grid (caption not visible in screenshot). Both **TEST social publish operations PASSED**.
- This success is **not** a demonstrated end-to-end source HTML → Jev → event dedupe → Gmail approval → both networks run. Latest reviewed main monitor export remains the 18 Nov 40-node `Premuda - Line Status Monitor (5)(1).json`, with `publishMode:'dry_run'` in production. No post IDs or TEST workflow export were supplied.
- Next: export/review the actual successful TEST publishing workflow **without rerunning posts**, then clone the complete monitor into a manual-only fixture-backed TEST workflow using isolated TEST tables and no production WordPress updates. Test approval/rejection, added/updated/duplicate/removed events, and decide minimal per-platform retry tracking before production activation.

**Current actionable handoff:** [next-session.md](next-session.md).
