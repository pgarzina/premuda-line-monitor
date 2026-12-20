# Decisions — latest checkpoint 20 December 2026

Current decisions superseding historical ADRs: Telegram replaces Gmail; Stories-only; both TEST and PROD branches retained in the same workflow with manual wiring, no publishMode switch; full notice on image with official TP Line URL; GPT-6.1 Terra replaces deprecated GPT-5-mini; single approval candidate guard rather than looping; minimal known-marker production guard; supervised MVP deployed and first real warning/Stories verified after Facebook auth recovery.

## 20 December decisions

- **Warning is distinct from cancellation:** explicit possible_interruption status, new/updated warnings routed to manual review; never reinterpret possible as confirmed. Retain source text.
- **Human review in the existing flow:** NEEDS_REVIEW -> Telegram (20 min) -> explicit yes continues existing validation and storage. No or timeout ends with no snapshot update; invalid or unknown extracted data may still fail. No general bypass.
- **One approval:** execution-local manualReviewApproved flag derived from incoming response, propagated through candidates; IF skips duplicate Telegram prompt, uses existing decision storage. No new data table column, retry loop or separate workflow.
- **Separate production identity:** dedicated Premuda n8n PROD system user with production assets, existing TEST user untouched. Facebook Page bearer credential replaced after 190/467; Instagram existing credential succeeded and was left alone. No tokens in repository.
- **Recovery only after checking publication state and source freshness:** retry failed execution using prior execution data after repairing cause; snapshot already updated means fresh execution may not announce. No blind partial-success retry.

See [handoff](next-session.md) and [decision timeline](../docs/DECISION_TIMELINE.md) for rationale, evidence and limitations.

---

## Historical ADRs

# Decisions / ADRs

> **Historical decisions (18 November 2026):** ADR-014–016 at the bottom describe the latest social-post rules, isolated TEST environment and Instagram System User token. ADR-001–013 document historical rationale and may describe superseded wiring. See [workflow.md](workflow.md), [social-publishing.md](social-publishing.md) and [next-session.md](next-session.md).


## ADR-001 — Full-body extraction accepted for v1
The user explicitly preferred robustness and simplicity over selectors such as `#slinija-items > h3.mt-1`. Feed readable `body` text to Jev. Revisit splitting when monitoring shows misclassification or duplicate issues.

## ADR-002 — Simple relevance prefilter
IF `pageText` contains `Premuda` OR `9401`; false ends workflow, true goes to Jev. Assumes operator names the relevant stop/route; monitor for false negatives.

## ADR-003 — Jev classification rather than regex-only routing
Jev TypeSafe AI route choices: Cancellation, Other change, No relevant notice, Needs review; low-confidence fallback ~0.90 (prototype). Playground success with entire text was encouraging but not statistically validated; preserve manual approval.

## ADR-004 — Human approval → selective automation
Gmail `Send and Wait for Approval` sends approve/reject and returns `data.approved`, `data.respondedAt`. Store decisions. Later enable auto-publishing only for verified line-specific cases, with kill switch, staleness checks and audit log.

## ADR-005 — Data Table for deduplication
`premuda_line_announcements` stores `eventKey`, `operator`, `line`, `status`, `announcementText`, `sourceUrl`, `approvalStatus`, `detectedAt`. `If Row Does Not Exist` uses equality implicit in column + value. Insert only new keys, then update approval.

## ADR-006 — Known weakness: entire-page hash
Current prototype hashes entire `pageText`, not the 9401 incident. If 9401 is cancelled at 08:00 and an unrelated 9604 cancellation is added at 09:00, the hash changes and an unnecessary second approval email can be sent. Before production, separate **incident identity** (operator + route + sailing date/time/direction) from **incident version** (specific change/status). Keep full-text Jev input if desired; make identity logic more selective downstream.

## ADR-007 — Safety-first publishing
No social or WordPress publication connected yet. Test fixtures must never publish even if an approval happens. No confirmation of resumed sailing just from an empty status page.

## ADR-008 — WordPress status page before social publishing
Next milestone is a **draft** `premuda.hr/stanje-linija` page and proof-of-connection using n8n's native WordPress Page Get/Update operations. Build central status surface first; connect actual approved data only after per-incident deduplication, status mapping, staleness and simulation checks work. Social/Viber become distribution channels pointing back to the status page.

## ADR-009 — Open-source release goal
Project is intended to become public once mature. Publish a **sanitized** n8n workflow JSON with fixtures and setup documentation, not live credentials or execution history. Choose license explicitly before publication.

## Rejected/deferred approaches
- Hard-coded announcement CSS selectors: fragile on site redesign.
- Browser automation: unnecessary when notices arrive in server HTML.
- Heuristic date splitting: tested idea, explicitly deferred by user.
- Viber automation: Community has potential integrations but bot/commercial availability must be checked; manual ready-to-copy message acceptable initially.

## ADR-010 — Supervised draft-only scheduled pilot (17 Nov 2026)

The user wants a small working MVP, no enterprise monitoring platform, and combined practical steps. A 30-minute Schedule Trigger is wired to the official TP Line fetch, and the user observed one scheduled unchanged-page execution. Keep WordPress page **1569** in Draft until a genuine real 9401 notice passes the full Gmail approval and new content builder. Export `active:false` conflicts with the observed scheduled execution; confirm current status in n8n UI. Schedule rule still has an unwanted trailing empty interval object.

## ADR-011 — Full WordPress replacement from one matched approved source notice (17 Nov 2026)

**Chosen over both append-to-existing-WordPress and historical-Data-Table aggregation.** `Build WordPress Content` uses the original captured `Compare Snapshots.currentPageText` plus the approved announcement row and renders **one complete WordPress page**. It requires exactly one relevant Premuda/9401 line, exact normalized matching text, confirmed interruption wording, a dated key, source, operator/route and explicit approval. Multiple notices or mismatch **fail closed** for manual review. The page is not a full TP Line mirror nor a live operational truth; it contains a dated manually approved notice and official source link. No re-fetch after Gmail waits; reviewer must verify freshness.

## ADR-012 — Manual approval failure recovery during supervised pilot (17 Nov 2026)

No new queue, retries or separate Error Trigger workflow now. The database stores `pending` before Gmail; `Safe to Update Snapshot?` also checkpoints the source in parallel. If Gmail fails, a normal rerun will **not** resend because `Prepare Approval Candidates` selects only missing new event rows. Inspect failed n8n executions and the exact pending row, confirm notice is still current, re-feed that same event through an isolated approval path, and restore original connections. This is a **manual recovery procedure**, not reliable unattended delivery. Reconsider automatic error notifications only before an unattended/public launch.

## ADR-013 — Conservative source change semantics (17 Nov 2026)

The current implementation extracts `section.content`, compares full snapshots via Jev, and deduplicates per-newline Premuda notice text. It only supports clearly worded interruptions (`plovidba u prekidu|ne plovi|otkazan`). Corrections/removal without explicit resumption, unexpected page structure, mixed or multiline notices and missing dates should not trigger unsupported public status updates. No “all clear” inference from a disappeared announcement. The code still contains an unreachable `first_snapshot` branch; baseline startup must be handled consciously.


## ADR-014 — Social posts only for added/updated interruptions; one generic image (18 Nov 2026)

User chose **one generic fixed image** with the operator announcement in a dynamic Croatian caption. Do not create three visual templates: social posts are eligible only for **new or materially updated interruption notices** after Gmail approval. `NOTICE_REMOVED` updates the WordPress mirror only; no automatic resumption post. Keep the existing Jev route names, event-key dedupe and approval flow.

## ADR-015 — Production social kill switch + isolated TEST accounts (18 Nov 2026)

The main workflow's `Build Social Post` emits `publishMode:'dry_run'`; `Social Publish Enabled?` permits FB/IG only on True (`live`), and False is disconnected. Production publisher nodes reference actual Premuda Page and Instagram IDs and must **not** be manually executed. For end-to-end publication testing, use a **separate manual-only n8n TEST workflow**, explicit TEST account credentials and IDs, obviously synthetic caption, and no production Data Tables or WordPress writer. The TEST feeds are not private; avoid misrepresenting mock disruptions. Reuse one test workflow and group steps, not many tiny setup phases.

## ADR-016 — Explicit portfolio System User for Instagram TEST token (18 Nov 2026)

The Unified Login path repeatedly produced valid-looking tokens but returned `GET /me/assigned_instagram_accounts` = `data:[]` (sometimes even the production IG ID), and direct TEST IG lookup failed. The business had confusing multiple portfolios/browser account identities. After confirming the correct `Island Premuda | Otok Premuda` portfolio and the separate TEST Facebook/Instagram assets, the user created Employee **System User `Premuda n8n TEST`** with `Premuda Social Publisher` app access and TEST Instagram Content access. The generated system-user Bearer token saved in n8n passed **direct, read-only** `GET /17841459939870477?fields=id,username`. This does not establish a successful public publish yet.

**Security follow-up:** Page access tokens were pasted into troubleshooting chat; verify revocation/rotation. No access tokens or raw n8n credential-bearing exports in Git. **Operational limitation:** upstream event dedupe does not prevent FB/IG duplicate posts on partial success/retries; resolve minimally before unsupervised publishing.

## ADR-017 — TEST posts prove Meta publishing, not full monitor integration (19 Nov 2026)

On 18 Nov the user successfully published a mock 9401 notice to Facebook **Premuda Monitor TEST** (with visible text/link/hashtags) and a Premuda photo to Instagram **@premuda.monitor.test**. Screenshots substantiate both TEST feed posts, **not** the exact IG caption, publication IDs or the complete source-detection/approval sequence. The initial FB POST failed from a logged-out-user token; the user later showed a successful post, so the correct TEST Page URL is established but the token's long-term lifecycle is not verified. Preserve the production `dry_run` guard; **do not repeat basic Meta setup**. Next implement/test an isolated full-monitor E2E copy with mock TP Line notices and TEST-only Data Tables/Meta assets, and choose minimal handling for partially successful social requests. Do not add another upstream event-deduplication pipeline.


## ADR-018 — First completed E2E monitor tests and manual execution semantics (22 Nov 2026)

User verified a complete new synthetic-notice run by clicking n8n **Execute workflow** from the main canvas: source extraction/classification, storage, WP update to page 1569, Gmail approval, FB TEST and IG TEST publishing. Next the user unpinned HTML and reported success against a **real TP Line announcement**. Earlier failures to execute `Build WordPress Content` or `Create IG Container1` occurred when the user clicked **Execute step** on `Publish FB Post1`, which intentionally scopes to upstream requirements and excludes sibling branches; do not redesign the WP JS or duplicate n8n branches based on that symptom. Keep current build guarded; don't autoactivate production.

## ADR-019 — Optional social Stories are separate publishing destinations (22 Nov 2026)

Both Instagram Business and Facebook Page support API Story publishing, but feed publication cannot be assumed to automatically share to Story via a one-click-like API flag. If implemented, reuse **one existing approval** and add **separate FB Story and IG Story operations** with a 9:16 graphic carrying the notice details. No new Story nodes, credentials or automatic publishing were implemented this session. Verify story eligibility, image formats, API behavior and per-channel failure recovery in TEST before launch. No automatic confirmed-resumption stories.

## ADR-020 — Stories-only publishing with dynamic full-notice artwork (26 Nov 2026)

**Status: Adopted; one supervised TEST end-to-end pass reported.** Replaces the feed-post publication format from ADR-014 and the optional feed+Story experiment in ADR-019. Preserve the earlier decision rationale as historical.

- Only **new or materially updated TP Line 9401 interruption notices**, after human approval, are eligible for social publishing. WordPress is the persistent current-status record; `NOTICE_REMOVED` is WordPress-only and never an inferred resumption.
- Publish **only FB and IG Stories**, not feed posts. Avoid a static Story redirect: every Story image must show the **full original operator notice**. Use the blank 9:16 Premuda aerial-photo template with one white text area; n8n overlays `Build Social Post.storyText` derived from stored `announcementText`, uploads rendered media to WordPress and feeds its public URL to Meta Story APIs.
- Keep the **main** n8n workflow and prior event deduplication, WP page updates, and Gmail approval. The user removed `Social Publish Enabled?` / `publishMode` after using TEST-only social destinations; this is *not* a dry-run kill switch. Production nodes may remain disconnected in the canvas.
- **Evidence:** on 26 Nov, user confirmed the full supervised run updated WP and published Stories to both **TEST** accounts. Do not infer exact-once guarantees, complete long-text fit, active schedule, or production signoff. The last inspected workflow export predated the final reported pass.
- Before production: extensive regression suite including partial delivery, remove old/disconnected feed paths, verify token roles/IDs, undo mock pins/snapshot, inspect latest workflow.

## ADR-021 — Telegram approval desired, Gmail retained until verified (26 Nov 2026)

**Status: Planned, not implemented.** Next session: change the approval notification and decision interaction from Gmail to Telegram (mobile push, Approve/Reject), **without changing event identity, AI routing, WordPress publication, or Story generation/publishing**. Configure authorized chat/recipient, decision mapping and no-response/failure handling. Test with TEST Meta accounts first; retain the working Gmail approval as rollback until Telegram is proven. Only then remove unused email nodes and cut over social publishing to real Premuda accounts.
