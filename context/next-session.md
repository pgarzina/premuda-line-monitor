# Next session — checkpoint 19 November 2026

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
