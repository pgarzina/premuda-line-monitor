# Decision timeline — production acceptance update, 20 December 2026

## 20 December — Possible interruption, Telegram review and production token recovery

- Real source text announced **MOGUĆ PREKID PLOVIDBE** for TP Line 9401, rather than a confirmed cancellation. Earlier NEEDS_REVIEW stopped with no snapshot update. User wanted mobile human review and continuation rather than investigating a failed execution each time.
- Added explicit `possible_interruption` in both AI status arrays, Jev warning routing and existing event/publishing acceptance checks. Preserve exact original wording; no false conversion to confirmed interruption. NEEDS_REVIEW -> Telegram with 20-minute limit -> approved existing validation, rejected/timeout stops.
- Reused the incoming manual approval as an execution-only flag. Earlier proposal to inspect a named node's isExecuted in the Code editor hit type-checking issues and risked branch complexity; switched to `manualReviewApproved` propagated through candidates. Already Approved in Review? avoids double approval; other events use existing Telegram approval.
- Static export review found missing current enum and inverted IF connection; owner corrected both and simplified Save Approval Decision. Final static/local checks passed.
- First live warning processed and snapshot updated. FB upload failed due to invalid session/token (190/467), preventing IG branch. Existing system user had TEST assets only; created dedicated production System User, retrieved Page token and replaced FB bearer credential. Owner retried failed execution with current version after confirming neither Story published. **Both real Stories confirmed by owner.** IG credential unchanged.
- Keep existing 30-minute schedule; no automated retries/loops added. Supervised production acceptance achieved; continue observing real use.

## 26–29 November — Approval and publishing simplification

- **Gmail -> Telegram:** implemented in main workflow, authorized chat, approve/reject and 60-minute timeout. Direct approval, rejection and timeout tests observed; owner reported additional successful tests. Gmail node removed after testing.
- **Story destination link:** owner chose official TP Line status URL on Story template rather than premuda.hr status page until additional operators are integrated.
- **Keep both publishing environments:** owner rejected replacing TEST nodes with production nodes; duplicated the seven working Story nodes and configured real account IDs/credentials. Manual reconnection rather than extra Switch or routing config. Legacy disconnected feed nodes removed.
- Simplified social builder to storyText, neutralized media filename, cleaned simulated DB rows while retaining baseline. One-candidate guard added, rather than loops. Production-only marker guard proposed and subsequently connected.

## 13 December — Model deprecation and MVP launch

- GPT-5-mini returned a deprecation error in n8n. Replaced with GPT-6.1 Terra, no prompt/schema refactor. Live run classified NOTICE_REMOVED and updated WP; repeat unchanged run stopped before AI.
- Owner explicitly chose minimal changes and skipped read-only Meta credential tests. Connected PROD guard and real Story branches, disconnected TEST and manual trigger, enabled 30-minute schedule and published. Final JSON confirmed active:true, no pins, correct wiring. First genuine Stories next observed 20 Dec.

---

## Historical timeline (through 26 November; current-status statements below are superseded)

# Premuda Line Monitor — Decision and Pivot Timeline

> **Working research notes — updated 26 November 2026.** The dates below are the best-supported conversation/workflow checkpoints, not always exact deployment times. This document is deliberately explicit about **implemented**, **replaced**, **reverted**, **tested**, and **proposed** changes. It is a companion to the [blog draft](blog/premuda-monitor-retrospective-draft.md).

## The biggest changes of direction — at a glance

| Period | Initial idea / assumption | What replaced or modified it | Actual status |
|---|---|---|---|
| 3 Nov | Monitor multiple ferry operators immediately | Start with TP Line **9401**; defer Jadrolinija | **Implemented scope reduction** |
| 3–4 Nov | Regex/Code can identify cancellations | Jev classifies freeform status language, with deterministic guardrails | **Implemented early pivot** |
| 4–6 Nov | Whole-page hash identifies a new cancellation | Compare source snapshots separately from **per-notice event keys** | **Replaced**, later hardened |
| 4–6 Nov | Precise CSS/handwritten splitting might extract each notice | Readable page text + AI interpretation; avoid brittle markup assumptions | **Evolving decision**, further pivot 19–20 Nov |
| 12–13 Nov | Multiple independent existence/insert paths | Collect → find missing → insert → verify complete batch → guard snapshot | **Replaced and tested** |
| 16–18 Nov | Append to WP or reconstruct from historical events; initially render one approved notice | **Replace WP content** from current extracted notices; keep approval for *social* | **Replaced/evolved, tested** |
| 17–18 Nov | Removal of a notice might imply resumed sailings | **NOTICE_REMOVED** refreshes WP only; no “all clear” or social post | **Adopted**, removal-path final regression still pending |
| 18–20 Nov | Code parses multiline announcements into line-specific notices | **OpenAI (GPT-5-mini) structured extraction** + Jev router + code for validation/deduplication | **Major replacement, tested** |
| 18–20 Nov | Standard login/token approach should suffice for Meta | Dedicated TEST system user and correctly scoped Facebook **Page** token | **Replaced auth approach, TEST publishing passed** |
| 20–22 Nov | Skipped WP/IG nodes indicate broken routing | Realized **Execute step** on FB is scoped; use **Execute workflow** for E2E | **Misdiagnosis reversed, confirmed** |
| 22–26 Nov | Permanent feed posts are suitable for transient cancellations | **Stories only** on FB+IG, one reusable image template + dynamic full notice text, WP as durable record | **Implemented and supervised TEST E2E PASSED 26 Nov** |
| 22–26 Nov | Gmail is fine for human approvals | Switch to Telegram mobile push with Approve/Reject | **Next session; Gmail still active** |

## Chronological event log

### 3 November — The problem and first MVP boundary
**Decision:** build on n8n Cloud, poll at ~30-minute intervals, start with the official TP Line status page and Premuda route 9401. Other routes/operators (including Jadrolinija) can follow. Human approval required from the start; community distribution via premuda.hr, FB/IG and eventually Viber.

**Why it matters:** this made the problem small enough to test without developing every integration up front. The initial goal included different sailing changes; the first supported publishing cases later narrowed to interruptions.

**Status:** core TP Line flow implemented; other operator and Viber integrations deferred.

### 3–4 November — Basic HTML + Code prototype
**Decision:** fetch HTML, extract page body text, look for “Premuda”/“9401”, and use simple Code/regex classification. Synthetic notices confirmed that retrieval and routing worked.

**Friction:** source formatting, multiple operators/lines, and inconsistent natural-language announcements make literal matching fragile.

**Status:** first prototype; Code-only interpretation was subsequently superseded.

### 4 November — Jev replaces regex-only classification
**Decision:** try Jev / TypeSafe AI for routing meaningful changes, rather than asking regex alone to decide what an operator meant. Preserve explicit relevance checks, conservative fallback and Gmail approval.

**Status:** implemented; Jev remained in the later OpenAI-extractor architecture.

### 4 November — Gmail approvals and naive deduplication
**Decision:** use n8n Data Tables for event storage, use a normalized hash as an event key, and send a Gmail **Send and Wait** approval request. Approve/reject tests worked.

**Friction:** the earliest key was based on the whole page; the user identified that a new unrelated-route notice could cause repeated Premuda approvals.

**Status:** Gmail **still implemented** as of 22 Nov. Event identity model replaced.

### 4–6 November — Operator page structure and event identity rethink
**Decision change:** distinguish **the page changing** from **the 9401 notice changing**. Avoid overcommitting to brittle CSS selectors or guessed multiline splitting. Test source HTML examples, including archived TP Line pages with routes unrelated to Premuda.

**Status:** snapshot comparison + per-notice hashing later implemented. The user preferred simple full-text interpretation until evidence justified more complexity.

### 12–13 November — Replace fragile insert logic with batch persistence
**Decision change:** do not rely on a scattered set of existence checks. Collect notice events, read already-stored keys, insert only missing events, reread, verify expected count and duplicates, and advance the snapshot only after guarded success.

**Evidence:** tests included multiple notices, all-existing paths and mixed missing/existing cases.

**Status:** implemented and tested. This deduplicates **events**, not necessarily retries of individual social-platform publication.

### 13–17 November — Tighten source and baseline semantics
**Decision:** extract readable **section.content**, preserve a valid baseline, skip unchanged snapshots and route actual relevant changes through Jev. A synthetic notice removed from a previous snapshot sometimes yielded conservative **NEEDS_REVIEW**, motivating clearer removal routing and baseline synchronization.

**Status:** workflow refined; unknown/ambiguous cases fail closed.

### 16–18 November — WordPress strategy changes twice in useful ways
**Options considered:** append new HTML to an existing page; rebuild page from stored historical events; or fully replace it from the current source.

**Decision 1 (around 17 Nov):** full replacement rather than append/history aggregation, initially from one exactly matched approved interruption. A WordPress draft write was validated.

**Decision 2 (18–20 Nov evolution):** once the monitored content and social approval were separated, WordPress became a **current source-notice mirror**, built from structured extracted current notices; Gmail approval gates **social posts**, not the existence of a WP page update.

**Status:** revised WP builder and complete supervised WordPress update verified 20–22 Nov. Page publicity and actual latest n8n revision should still be checked before a production announcement.

### 17 November — Scheduled pilot, with narrow operating scope
**Decision:** connect 30-minute scheduled runs to the official source, keep public/social behavior controlled. User saw a scheduled unchanged-page execution with no new event.

**Status:** schedule was tested, but current active state after manual testing must be verified in n8n. Do not assume unattended deployment.

### 17–18 November — Notice removal is not resumption
**Decision change:** define clear classifications: **CANCELLATION_ADDED_OR_UPDATED**, **NOTICE_REMOVED**, **NO_RELEVANT_CHANGE**, **NEEDS_REVIEW**. A disappearance can update the WP mirror but is not grounds for a “service restored” social post.

**Status:** adopted in workflow design. A final dedicated notice-removal regression test remains on the next-session list.

### 18 November — Social scope narrows; one creative, separate TEST assets
**Decision change:** no social messages for every page edit; only confirmed **new or updated 9401 interruptions** go to social after approval. Reuse one generic image + a Croatian dynamic caption instead of creating separate status-specific designs.

**Safety change:** introduce **publishMode = dry_run** and a routing gate, and create separate TEST Facebook/Instagram assets.

**Status:** social integration tested on TEST assets. Actual production-safety switch requires audit against current n8n configuration.

### 18–20 November — Meta authentication path changes
**Initial path:** ordinary login flows and Meta tokens; these sometimes returned no assigned TEST account, returned production IDs or expired.

**Replacement:** use a dedicated employee **System User** with TEST asset rights. For Facebook, enable **pages_manage_posts**, **pages_read_engagement** and **pages_show_list**, then call **/me/accounts** and use the returned **Page Access Token** for the TEST feed-post request. A System User token and a Page token are **not interchangeable** for the tested operation.

**Evidence:** after error codes for expired credentials, missing permissions and **(#200)** publishing denial, user confirmed a valid **Page** token and successful TEST Facebook publication. TEST Instagram also published successfully.

**Status:** resolved for TEST; expiry/long-term operational rotation remains to validate.

### 19–20 November — The largest pivot: OpenAI extraction instead of brittle parsing code
**Trigger:** the old **Prepare Premuda Event** code split a multiline operator announcement into separate lines, rejecting a notice starting with a wind icon and an interruption line. This was a real limitation of our rule-based extraction assumptions.

**Replacement:** add **AI Extract Notices** (n8n Information Extractor backed by OpenAI GPT-5-mini in the tested design), returning structured **previousNotices/currentNotices** and normalized route/date/status/sourceText. Jev still compares/routs, and deterministic code still rejects wrong routes/unknown statuses, stores per-notice keys and prepares WordPress content.

**Evidence:** synthetic changes in expected resumption time, event-key generation, WP content builder, and later complete E2E tests passed.

**Status:** **implemented**. This was **not** “replace every Code node with AI,” and **not** an autonomous AI decision to publish.

### 20 November — Mistaken diagnosis reversed: WP/IG “stopped”
**Symptom:** Facebook published, while **Build WordPress Content** and **Create IG Container1** showed no output.

**Initial hypothesis:** Code node or multi-inbound routing bug; temporary branch reconnection was discussed.

**Actual explanation:** user had clicked **Execute step** on **Publish FB Post1**. That ran only the FB-upstream dependency path, not sibling WP/Instagram branches. Using **Execute workflow** from the main n8n canvas ran the full graph.

**Status:** **confirmed reversal of diagnosis**, not a required WordPress refactor. This is an excellent blog example about debugging the execution context first.

### 20–22 November — First integrated mock and real-source successes
**Test 1:** a fresh synthetic 23 Nov interruption passed the complete manual workflow: event persistence, WordPress update, Gmail approval, TEST FB and TEST Instagram feed publishing. User observed updated WP and new posts on both profiles.

**Test 2 (22 Nov):** user unpinned mock HTML and reported expected behavior against a **real new TP Line announcement**. That is strong supervised E2E evidence, not proof of long-term unattended safety.

**Status:** completed supervised milestones. Remaining: unchanged source, **NOTICE_REMOVED**, and new interruption after removal.

### 22 November — Publishing strategy reconsidered (proposed, not implemented)
**Question:** do many ferry cancellations belong as permanent Facebook and Instagram feed posts?

**Possible replacement:** use **FB/IG Stories** for time-sensitive operational alerts, keep WordPress as the persistent current-status destination; perhaps reserve feed posts for prolonged or exceptional disruptions. Stories usually disappear from public viewing after 24 hours, which creates a separate design question for announcements about future dates or lasting disruptions. API Stories require **separate publishing operations**, not a feed-post option.

**Status:** **proposal only**. Feed posting remains the last TEST-verified social output. No Story branch was added.

### 22 November — Approval-channel reconsideration (proposed, not implemented)
**Question:** Gmail notifications are functional, but can approval happen as a mobile push with one tap?

**Possible replacement:** n8n Telegram **Send and Wait for Response** with Approve/Decline inside the chat, restricted to an authorized recipient. Slack or Teams could also be considered, but Telegram was the preferred simple candidate.

**Status:** **proposal only**. No Telegram bot, credentials, nodes, or approval-result remapping have been tested/implemented. Gmail remains the working approval channel.

### 23–26 November — Feed posts replaced by Stories only; dynamic image instead of static redirect
**Decision change:** Permanent Facebook/Instagram feed posts would accumulate unnecessary alerts. Use **Stories only** for new or materially updated TP Line 9401 interruptions, while WordPress remains the persistent current-notice record. The user rejected a generic “visit website” Story because every Story must show the **complete actual TP Line announcement**.

**Implementation:** Reuse the existing main n8n flow and Gmail approval, event deduplication, and WP status synchronization. Build a reusable 9:16 Story template with a **single blank white notice area** and the user's Premuda aerial-photo background. `Build Social Post.storyText` carries the original source announcement. `Get Story Template` → `Render Story Image` overlays it → `Upload Story Media` provides a public WordPress media URL → TEST FB photo Story and TEST IG Story publishing. Rejected elaborate field-by-field layout in favor of displaying source text with minimal formatting.

**Validation (26 November):** User confirmed a supervised full test resulted in **both Facebook TEST and Instagram TEST Stories published, and WordPress updated**. The user also removed the `Social Publish Enabled?` gate and `publishMode` while restricting connected social destinations to TEST assets. The latest post-success n8n JSON/export was not supplied; this is a reported observed milestone, not proof of retry/idempotency or a production launch.

**Status:** **Implemented and end-to-end TEST-confirmed** for one supervised scenario. Old disconnected production feed nodes and stale configuration still require cleanup; live account cutover not done.

### 26 November — Telegram approval chosen as next replacement, not yet implemented
**Decision:** After proving Stories-only delivery, next session will replace email/Gmail approval with a mobile Telegram Approve/Reject flow. Keep Gmail working as a rollback until Telegram's authorized recipient, approve/reject, timeout and resume behavior pass. Then run thorough regressions, clean obsolete nodes, and only afterward switch Meta publishing from TEST to real Premuda accounts.

**Status:** **Planned, not implemented**. Gmail remains operational.

## Current state and important unfinished work

**Verified by user through 26 Nov:** supervised **Stories-only** main workflow published FB TEST and IG TEST Stories and updated WordPress. Earlier feed-post and live TP Line milestones remain historically valid. **No Telegram approval or production-account Stories have been implemented.**

**Next priorities:** Telegram approval with Gmail rollback → supervised regression suite (unchanged, irrelevant route, updated notice, rejection/timeout, `NOTICE_REMOVED`, new interruption after removal, long Story text, partial FB/IG failure/idempotency) → remove disconnected feed/test clutter and audit actual workflow JSON → restore source/snapshot/WordPress after simulation and intentionally switch to real FB/IG destinations. Check exposed token rotation and current schedule.

## Sources / evidence trail

- [Project chronology](../context/conversation-history.md) — reconstructed chronological account of sessions.
- [Decision records](../context/decisions.md) — ADR-001 through ADR-019, including decisions that were later superseded.
- [Workflow and current-vs-old-export caveat](../context/workflow.md).
- [Testing evidence and remaining cases](../context/testing.md).
- [Social publishing and credential history](../context/social-publishing.md).
- [Next-session handoff](../context/next-session.md).
- [MVP plan](../MVP_PLAN.md).

**Accuracy note:** Git commits and retrospective chat summaries are not a definitive deployment log. Dates marked as ranges refer to design/test periods. Past document sections sometimes reflect an earlier architecture; use the 26 Nov handoff as the latest tested milestone. All external-publication copy should be checked by the project owner before release.
