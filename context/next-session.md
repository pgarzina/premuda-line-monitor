# Next session — 20 December 2026: production Stories verified

**START HERE.** The TP Line 9401 MVP is running in n8n Cloud every 30 minutes. The first genuine warning was manually approved, WordPress and the snapshot were updated, and the owner confirmed both production FB and IG Stories after recovering a failed Facebook request. Leave the monitor running; do not rebuild or overengineer.

## Latest workflow / evidence

- Latest inspected export: `Premuda - Line Status Monitor (1)(5).json` (20 Dec), 54 nodes, active:true, no pinned data, official TP Line source, schedule every 30 minutes, Europe/Zagreb, executionOrder v1. Manual Trigger and TEST publishing branches disconnected. Raw export not committed; contains private operational metadata. The owner made the live changes and ran the updated workflow.
- On 20 Dec the operator published `20.12.2026 - OLIB - PREMUDA - SILBA - ZADAR - MOGUĆ PREKID PLOVIDBE - 9401`. Original Jev route NEEDS_REVIEW threw with page hash 8f6040b; no snapshot update. A possible interruption is a warning, not a confirmed cancellation.
- Both extraction schema arrays now include `possible_interruption`, with explicit Croatian terminology in the prompt. Jev sends a new/materially changed warning to NEEDS_REVIEW; unchanged warnings do not create an event, removed warnings are NOTICE_REMOVED unless another material change takes precedence.
- NEEDS_REVIEW now goes to `Review Premuda Notice - Telegram` (20-minute wait) -> `Review Approved?` true -> existing `Prepare Premuda Event`. Reject/timeout stop with no snapshot update. The existing deterministic checks still apply; approval is not permission to invent data or bypass invalid/unknown status.
- Prepare Premuda Event accepts and hashes the actual status (interrupted / possible_interruption), requires the review response for a changed possible_interruption, sets execution-only `manualReviewApproved` from the incoming Telegram response. It survives the in-memory batch/candidate pipeline, not a data-table column. Snapshot Update Guard, Prepare Approval Candidates and Build Social Post accept both statuses.
- `Already Approved in Review?` true -> Save Approval Decision directly; false -> regular Telegram (60 min) -> Save Approval Decision. Normal confirmed cancellations retain the existing approval gate for Stories. No second Telegram prompt on a manually approved warning. WP reflects the current original notice, not an inferred cancellation or restoration.
- Static review of final export confirmed both schema enums, IF output connections and approval expression. Local JS checks: approved warning passed batch validation and Story text preserved original wording; unapproved warning and unknown status blocked; confirmed cancellation still processed; manual/ordinary approval, rejection and timeout decision expressions evaluated as expected. New manual-review reject/timeout and a complete confirmed-cancellation live regression were not performed.
- Execution list showed scheduled successes (e.g. 10:21 and 10:51) and several failed runs around the warning. Live run #1148 at 12:53:51 reached approved Story publishing and saved snapshot; Facebook upload failed with OAuthException 190/467 (invalid session/token), before IG branch executed.
- Created a dedicated `Premuda n8n PROD` Meta system user separate from `Premuda n8n TEST`. Assigned production Page, IG and existing Premuda Social Publisher app; generated system user token, retrieved production Page token via Graph API Explorer, replaced n8n `Meta - Premuda Facebook` bearer credential (shared by both FB Story requests). Instagram credential was not changed in this session; it succeeded on retry. Actual token expiration was not independently inspected. Never include tokens in docs/chats/exports.
- Retried failed execution #1148 with **current version** (previous execution data), after checking snapshot had updated and neither Story had been published. Owner confirmed both real FB + IG Stories went live. Supervised acceptance passed with recovery; not proof of fully unattended reliability. No fresh full run or snapshot reset was required.

## Next session — operations only

1. Ask whether scheduled runs and new notices behaved as expected. Review real errors and Telegram approval messages; compare the source before clicking approval. No fake production notices.
2. On error, examine execution and current source. Identify which destination(s), WP and snapshot succeeded before retrying. If 190/467 refresh affected Meta credential via production System User -> Page token; see [social publishing runbook](social-publishing.md). Keep TEST assets separate.
3. If snapshot already updated and both social branches failed/not run, a fresh scheduled run may stop at unchanged or dedupe. If the notice is still current, use original failed execution's Retry with current version after repairing the cause. Check both platforms for existing Stories first. Do not retry blindly after partial publication.
4. Only address observed failures or a requested improvement. Defer Jadrolinija, improved status page, HAK, Viber, error notifications, automated recovery and multi-event loops unless needed.

## Known limitations

- NEEDS_REVIEW approval allows valid new/updated events through existing guards; genuinely incomplete/conflicting/unknown notices may still stop after approval. Rejection/timeout leaves snapshot unchanged and may prompt again each 30-minute schedule while the source stays changed. 20-minute wait reduces overlap with schedule; no explicit freshness check or concurrency lock.
- A single missing approval candidate is supported; multi-candidate guard throws **after** insert (and potentially WP/snapshot update). Pending/rejected/timed-out events are not automatically reoffered on the regular approval path. No per-platform publish idempotency; errors can stop the other branch. Dec 20 retry succeeded only after verifying neither Story was published.
- IG single readiness check after Wait amount 20 (confirm Seconds in UI if needed), false branch unconnected. No error notification workflow.
- Known-marker simulation guard not a general dry run; executes after shared WP/media writes. TEST only isolates social destinations. Never use simulated inputs on active production page/tables or approve stale/fictional notices.
- Snapshot and WP timestamps do not update on every unchanged run. Event signature may miss wording-only changes that encode affected sailing details; classifier and deterministic validation are not comprehensive.
- Actual DB contents, token expiry, revocation of any previously exposed token and full unattended regression not independently verified. Keep credentials only in n8n; raw exports remain out of repository.

## End goal and scope

MVP: monitor TP Line 9401, mirror official notices in WordPress, human Telegram approval, transient FB/IG Stories with original notice and event dedupe. Deployed 13 Dec; 20 Dec first real warning and both production Stories confirmed following credential repair and retry. Observe real use; minimal changes only. Future additions (not committed scope or order): Jadrolinija, improved status page, HAK, Viber.

See [workflow](workflow.md), [testing](testing.md), [social publishing](social-publishing.md), [MVP plan](../MVP_PLAN.md), [decision timeline](../docs/DECISION_TIMELINE.md). Work in grouped steps; avoid overengineering.
