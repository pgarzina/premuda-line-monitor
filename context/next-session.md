# Next session — checkpoint 26 November 2026

**START HERE — authoritative handoff from 26 November 2026.** The user confirmed a successful supervised **main-workflow end-to-end test** using a simulated TP Line 9401 notice: **WordPress updated and Stories appeared on BOTH TEST Facebook and TEST Instagram**. This supersedes the prior TEST feed-post checkpoint for social publishing. **Not a production Stories launch or thorough regression sign-off.** No final post-success n8n JSON export was supplied; the last inspected export was from earlier in this session, before the last connection/cleanup steps.

## Confirmed progress — Stories-only migration (23–26 November)

- Decision: **Stories ONLY**, replacing Facebook/Instagram feed posts so temporary notices do not permanently clutter feeds. Story image must contain the entire relevant operator announcement, not merely a static call-to-action redirecting to the website.
- Existing **Gmail Send and Wait approval, event-key deduplication, AI extractor/Jev routing and WordPress status-page update** were retained. User approved using the **existing main n8n workflow**, not a separate test workflow.
- Story artwork: a reusable 9:16 branded Premuda/9401 background with **one blank white notice panel**; background was revised to use the user's aerial photograph of Premuda. Text for the white panel comes from the stored notice's full original `announcementText` via `Build Social Post.storyText`, rendered by n8n `Edit Image`. Keep text unaltered; verify readability and fit on long notices.
- Social branch as last discussed: `Approved for Social?` (True) → `Build Social Post` → `Get Story Template` → `Render Story Image` → `Upload Story Media` (WordPress Media, public `source_url`) → parallel **TEST** Facebook photo upload → photo Story, and Instagram Story container → Wait/Check → media publish.
- Facebook TEST Page ID `1417921358073660`; Instagram TEST account ID `17841459939870477`. Both TEST Stories were confirmed published by the user, and WP was updated.
- User removed the `Social Publish Enabled?` gate and the `publishMode` field after restricting the connected publish branches to TEST credentials/IDs. **Do not assume a global dry-run guard remains.** The Gmail approval and TEST account isolation are now crucial. The old disconnected production feed nodes may still be on canvas.
- The most recent inspected export during implementation still had an **HTML pin with TEST/SIMULACIJA**, `Schedule Trigger` disabled, and production social nodes disconnected. Final UI state after the user's successful test has **not** been exported/reviewed. Review the actual live n8n canvas next session, especially pins, credentials, wiring, publish side effects, and enabled status.

## Next session — do in this order, in consolidated batches

1. **Replace Gmail approval with Telegram mobile approval** (push + Approve/Reject) **in the existing main workflow**, after checking n8n Telegram capabilities and testing authorized recipient/chat, decision mapping, timeouts and resume behavior. Retain the Gmail branch as a rollback until Telegram end-to-end succeeds; don't change detection, dedupe or WordPress logic.
2. **Thorough supervised regression suite** against TEST social accounts: unchanged input/deduplication (no repeats); unrelated-line changes (no social); new/updated 9401 interruption (one approval and Stories); reject/timeout (no Stories); `NOTICE_REMOVED` (WP only, never assert service restored); new notice after removal; long/multiline source text visual fit; FB succeeds while IG fails and vice versa; re-run/manual recovery without duplicate Stories. Check live source versus pinned mocks, snapshot state and page 1569 carefully. TEST assets are publicly visible.
3. **Simplify/clean main canvas**: remove obsolete/disconnected Facebook/Instagram feed paths and stale helper/test nodes only after checking connections; rename `Publish FB Post1`/ `Publish IG Post1` to Story-specific names; drop unused `caption`/`imageUrl` only when safe; verify WordPress media generation, exact image URL, output mapping, wait units, approvals, event persistence. Avoid extra infrastructure.
4. **Only after sign-off**, deliberately replace the **connected TEST** FB/IG credentials and IDs with **real Premuda** FB Page `940640762465985` and IG account `17841480228342502`, confirm platform permissions, revoke any exposed tokens, unpin test HTML, restore any simulated WP content/snapshot, verify schedule and conduct one controlled real publication. Do not enable unattended production by accident.

**Do not blindly replay** a successful social publication: event-key deduplication doesn't guarantee per-platform Story idempotency. Verify current posts/media first. **No Telegram integration or production Story publishing has been completed yet.**

## Historical handoff — 22 November 2026 (superseded social publishing format)

**Historical checkpoint.** E2E publishing to WordPress + TEST Facebook + TEST Instagram **PASSED** with synthetic TP Line 9401 input, and the user subsequently unpinned the HTML node, ran the **live official TP Line source**, and reported that **everything worked as expected**. This is a functional supervised milestone, **not** an unattended production launch or a proof of retry/idempotency. Preserve the three remaining tests for next time. See [testing](testing.md), [social publishing](social-publishing.md), [workflow](workflow.md), [plan](../MVP_PLAN.md) and [backlog](../BACKLOG.md).

## What just worked — 20–22 November

1. **Source extraction / routing:** The n8n `HTML` node extracts `pageText` from TP Line; `AI Extract Notices` outputs structured `previousNotices` and `currentNotices`; Jev `TypeSafe AI1` chooses `CANCELLATION_ADDED_OR_UPDATED`, `NOTICE_REMOVED`, `NO_RELEVANT_CHANGE`, or `NEEDS_REVIEW`. A synthetic Nov 21 notice changing expected resumption 14:00 → 16:00 → 18:30 was tested; a separate Nov 23 mock interruption then passed the full workflow.
2. **Persistence / WP:** event-key deduplication confirmed `missingCount:0` for an already stored event (`TPLine-9401-21.11.2026-2c21cc57`). Running **Execute step** at `Publish FB Post1` executed only its upstream route, making sibling `Build WordPress Content` and `Create IG Container1` appear skipped. This was **not proven to be broken JavaScript**. Running **Execute workflow** from the main canvas completed the WordPress update as intended.
3. **Approval / social:** Gmail approval → TEST Facebook feed post and TEST Instagram feed post **PASSED** in one complete mock-source run. User personally observed the WordPress update and both new social posts. The current main n8n wiring includes TEST nodes `Publish FB Post1` and `Create IG Container1` → Wait → Check → `Publish IG Post1`; actual production Meta nodes must remain disconnected during tests.
4. **Real source:** On 22 Nov, a new TP Line notice was visible in the older workflow. User **unpinned `HTML`**, ran the new complete workflow against the official live source, and confirmed expected behavior end to end. Exact node response IDs / the live notice text were not supplied; avoid inventing them.

## Facebook token incident — resolved for TEST, don't redo setup

- Expired old TEST Facebook token led to `(#100)` missing `pages_read_engagement` and `(#200)` posting permission errors.
- In Meta Developers app **Premuda Social Publisher**, `pages_manage_posts`, `pages_read_engagement`, `pages_show_list` are enabled for testing. Employee System User `Premuda n8n TEST` has full TEST Page tasks including `MANAGE` and `CREATE_CONTENT`.
- Newly generated **System User token** queried `GET /me/accounts?fields=id,name,access_token` successfully; result for TEST Facebook Page `1417921358073660` included a **Page Access Token**. The Meta debugger confirmed its **Type: Page**. Use **that Page token** in n8n credential `Meta - Premuda Facebook TEST`, not the System User token. Subsequent FB publish succeeded. Never put token values in docs/chat.
- Instagram TEST is `@premuda.monitor.test` ID `17841459939870477`. Production FB/IG IDs are `940640762465985` / `17841480228342502`. Do not confuse them.

## Next session — exactly three supervised tests, in order

1. **Unchanged live notice / dedupe.** With official HTML unpinned, run **Execute workflow** (not an individual node). If source has not changed, `Has Page Changed?` should be false and **no** new row, Gmail approval, WP rewrite or FB/IG post. If the live source did change, record that this is *not* an unchanged-input test and test against a controlled fixture instead.
2. **`NOTICE_REMOVED`.** When the official operator removes a notice, verify Jev routes to `NOTICE_REMOVED`, WordPress content is refreshed from current source, snapshot advances after WP success and **no** Gmail/social post is emitted. If using simulated removals, first isolate/backup live snapshot and WP content, disable the schedule, use conspicuous TEST content and restore everything afterward. Do not publish a fabricated service-resumption claim.
3. **New notice after removal.** A genuinely new or controlled unique interruption should insert one event, prompt one Gmail approval and (when approved) update WP and post to TEST FB/IG once. **Do not blindly replay a successful publish**. Verify account IDs, caption, photo and publishing results. Reconcile any partial FB/IG success manually.

## After tests — go-live gate, not done automatically

- Verify **what is currently active** in n8n and schedule (30-minute trigger may have been disabled for manual tests); unpin all mock HTML; confirm live official URL, source HTML and snapshot state.
- Confirm WP page **1569** publication/visibility (not being in site navigation does not make the URL private). Restore normal content after any synthetic tests.
- Keep only TEST credentials/IDs connected until deliberate production approval; do **not** infer production `dry_run` from older exports. Check actual current `Build Social Post.publishMode`, `Social Publish Enabled?` and connected branches in n8n. Preserve Gmail review.
- Check FB Page token validity/expiry, any exposed tokens' rotation, IG wait unit in Seconds, pending Gmail approvals and errored executions. Event dedupe **does not** guarantee per-platform idempotency after partial publish.
- Current n8n JSON **after these tests has not been uploaded/reviewed/committed**. The repository describes observed behavior and past exports; it is **not an up-to-date workflow export**.
- User will manually edit/update existing FB and IG notices now. Keep changes to post editing separate from the monitor's current automatic new-post flow.
- **Optional future Stories enhancement:** IG Business Stories via a separate `media_type=STORIES` container/publish path; FB Page photo/video Story APIs via separate endpoints. API publishing a feed post does **not** provide a reliable one-flag “also share to Story” option. Design a dedicated vertical Story image and one approval covering up to four publish attempts only after the three tests; see [social publishing](social-publishing.md).

## Operating rules

Use full **Execute workflow**, never an individual FB node, for E2E; individual node execution does not exercise parallel IG/WP branches. Use one checkpoint at a time and avoid overengineering. No real-person/social credentials or unsanitized exports in Git. TEST accounts are publicly viewable; label mock notices. No automatic claims of normal service when operator notices disappear.

---

## Previous handoff — 19 November 2026 (historical, superseded above)

**Start here:** [Social publishing runbook](social-publishing.md) · [Current main n8n workflow](workflow.md) · [MVP plan](../MVP_PLAN.md) · [Backlog](../BACKLOG.md). Historical handoffs are [archived](next-session-archive-2026-11-17.md).

## Just completed — 18 November 2026

**Both isolated social publishing smoke tests PASSED.** The user supplied screenshots confirming:
- **Facebook TEST:** `Premuda Monitor TEST` Page (`1417921358073660`) displayed a new public TEST notice post with the correct 9401 label, explicit synthetic-notice text, hashtags and link to `https://premuda.hr/stanje-linija/`. Its link preview displayed a large blank preview-image area; cosmetic, not a publishing blocker.
- **Instagram TEST:** `@premuda.monitor.test` (`17841459939870477`) displayed a newly published Premuda photo in the profile grid. The caption is **not visible in the screenshot**; don't claim caption formatting visually validated.
- **Facebook authentication issue encountered:** The first `Publish FB Post` attempt failed with `Error validating access token: The session is invalid because the user logged out`. The URL was correct (`POST https://graph.facebook.com/v27.0/1417921358073660/feed`). The user subsequently confirmed successful FB and IG posts. Exact FB token rotation and expiration details **not confirmed**; recheck before unattended use.
- No evidence of any test post on the actual Premuda Facebook Page or Instagram profile.

**This is a Meta publishing smoke test, NOT full end-to-end TP Line monitoring.** The screenshots do not establish approval, event dedupe, WordPress update or retry handling as part of this successful TEST run. The user has NOT provided an updated TEST workflow export, so don't assume an exact node layout beyond what has been discussed.

## Production monitor — last inspected export

- File: `Premuda - Line Status Monitor (5)(1).json` (18 Nov) with **40 nodes**, exported `active:true`, one 30-minute Schedule Trigger, no pinned data or disabled nodes; both triggers go to official `Get TP line status`. Current published n8n revision not independently verified.
- Jev routing: **`CANCELLATION_ADDED_OR_UPDATED`**, **`NOTICE_REMOVED`**, **`NO_RELEVANT_CHANGE`**, **`NEEDS_REVIEW`**. Preserve these names. Only new/updated **interruptions** are candidates for social posts; a removed notice updates WP only and is **not** a confirmed service resumption.
- Existing dedupe: `Prepare Premuda Event` → `Collect Premuda Events` → `Find Missing Premuda Events` → insert missing → verify → snapshot guard. **Do not add another event-deduplication subsystem**.
- WordPress: `Build WordPress Content` replaces current notice content on page ID `1569`, then updates snapshot after a successful WP write. The actual page Draft/Published state must still be inspected in WordPress.
- Gmail: `Prepare Approval Candidates` (only newly stored relevant events) → `Approve Premuda Notice` → `Save Approval Decision` → `Approved for Social?`.
- Production `Build Social Post` still outputs `publishMode:'dry_run'`; `Social Publish Enabled?` routes **both** FB and IG from True, **False unconnected**. **Never execute an individual production HTTP POST node** (bypasses dry-run safety).
- Latest production export's IG `Wait` has `amount:20` with **no explicit unit**. Verify/switch to **Seconds** before any future production social activation. Do not assume the TEST workflow uses the same settings.

## Known TEST resources

| Resource | TEST | Production — DO NOT USE FOR MOCKS |
|---|---|---|
| Facebook Page | `Premuda Monitor TEST`, `1417921358073660` | `Premuda.hr - Otok Premuda`, `940640762465985` |
| Instagram profile | `@premuda.monitor.test`, `17841459939870477` | `@premuda.hr`, `17841480228342502` |
| Business portfolio | `Island Premuda \| Otok Premuda`, `2132768157493301` | Same portfolio, distinct assets |
| Facebook API app | `Premuda Line Monitor` | Same app |
| Instagram API app | `Premuda Social Publisher` | Same app |
| n8n credentials | `Meta - Premuda Facebook TEST`, `Meta - Premuda Instagram TEST` | `Meta - Premuda Facebook`, `Meta - Premuda Instagram.` |

TEST Instagram auth problem was resolved using **Employee System User `Premuda n8n TEST`**, ID `61596787807342`, assigned TEST IG Content + Instagram app access. The System User token succeeded at direct TEST Instagram GET, and the later IG post appeared on the TEST profile. Earlier Unified Login attempts were unreliable (`data:[]` or production IG ID); **do not redo that setup**. Facebook TEST posting now also works, though the exact current Page-token lifecycle remains to be confirmed.

## NEXT: one grouped batch — full end-to-end TEST workflow

**Do not re-run the basic social smoke test or repeat Meta setup.** Work from the successful TEST publisher and the last main monitor export:

1. **Inspect/export the current `Premuda Social Publisher TEST` workflow** (or user shares its JSON) to capture the working Facebook and Instagram publish settings, credentials, wait interval and actual post responses. No need to re-publish during inspection.
2. Build a **separate full-monitor TEST copy**, not by altering the scheduled production workflow. Connect an explicitly mocked TP Line HTML fixture, **separate TEST** `premuda_line_state` and `premuda_line_announcements` tables, TEST Meta credentials/IDs and the approval branch. Disable the TEST schedule and all production WordPress writes. If WP needs E2E validation, use a **separate draft/test page**, never page 1569.
3. In the isolated TEST copy, simulate **new interruption → one Gmail approval → FB+IG**, **unchanged/duplicate notice → no new post**, **updated interruption → new approval/post**, **rejected approval → no post**, **`NOTICE_REMOVED` → no social post**, and **irrelevant route → no social post**. Do not automatically rerun already published inputs; TEST posts are publicly viewable even on test accounts.
4. After this passes, decide the **smallest safe** publish-status tracking for a partial FB/IG success, failure/timeout or manual retry (the current upstream `eventKey` dedupe does not solve cross-platform idempotency). Consider minimal source-freshness check after a delayed approval.
5. Replace temporary Premuda JPG with **one** branded generic notice image + dynamic Croatian caption. Before any production social switch: review the final workflow JSON, WordPress state, TEST/public account IDs, FB token expiry, logging/errors, and pending Gmail approvals.

## Security, limits, and style

- Earlier chat included **three complete unrelated Facebook Page access tokens**. Revocation/rotation remains **unconfirmed**, so confirm before any unattended deployment; never paste secrets into chat or GitHub. Keep live workflow exports with account/credential/webhook metadata out of Git.
- `TEST` posts are publicly accessible on the TEST pages, not private Meta sandbox content. Make all mock notices conspicuously fake.
- User prefers **fast, consolidated batches**, not individual checkbox/node instructions, and **no unnecessary infrastructure**.
- No Jadrolinija or Viber integration yet.
