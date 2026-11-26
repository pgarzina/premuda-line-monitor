# Premuda Line Monitor (Stanje linija)

n8n Cloud workflow for notices affecting **TP Line 9401 / Premuda**. It monitors the operator's [status page](https://www.tp-line.hr/hr/stanjelinija), compares snapshots, filters out unrelated changes, persists new notices once, updates a WordPress status page and sends **Gmail approval for social-media posts**.

> **Checkpoint — 26 November 2026:** One supervised **main-flow Stories-only end-to-end TEST** passed: WordPress status page updated and both FB TEST and IG TEST Stories appeared. A reusable Premuda aerial-photo template is filled with the full announcement from TP Line (rather than a static website redirect). **Gmail approval still active.** Telegram approval, thorough regression tests, node cleanup and real social account cutover are **next**; no unattended production Stories launch has been verified. [Start with the next-session handoff](context/next-session.md).

## Writing and project retrospective

- **[Blog post draft — Building an AI-Powered Ferry Disruption Monitor for a Small Croatian Island](docs/blog/premuda-monitor-retrospective-draft.md)** — a first-person article draft, not published externally.
- **[Decision and pivot timeline](docs/DECISION_TIMELINE.md)** — chronological record of implementations, replacements, corrected diagnoses, and proposals (including **feed posts → Stories**, implemented and TEST-verified, and **Gmail → Telegram**, planned).

## Start here

1. **[Next-session handoff](context/next-session.md)** — latest verified results, risks and the next grouped implementation batch.
2. **[Social publishing setup](context/social-publishing.md)** — production/TEST account separation, TEST/production account separation, working Meta auth, dynamic Story image generation and next regression/cutover steps.
3. [Current workflow reference](context/workflow.md) and [flow diagram](docs/FLOW_GUIDE.md) — actual nodes/connections from the most recent supplied JSON.
4. [MVP plan](MVP_PLAN.md), [priority backlog](BACKLOG.md), [testing evidence](context/testing.md) and [decisions](context/decisions.md).
5. [Conversation chronology](context/conversation-history.md), [requirements](context/requirements.md), [fixtures](fixtures/) and [effort log](TIME_LOG.md).

## Current architecture (latest observed, 26 Nov)

```text
Manual Trigger / Schedule Trigger (30-minute cadence when enabled)
  -> Official TP Line status -> HTML text -> snapshot compare -> OpenAI extraction + Jev
       unchanged / unrelated route -> no social output
       NEEDS_REVIEW -> stop
       NOTICE_REMOVED -> WordPress current status only, no social
       CANCELLATION_ADDED_OR_UPDATED
          -> validate + dedupe + persist new event
          -> WordPress update + snapshot synchronization
          -> Prepare Approval Candidates -> Gmail Approve/Reject
             -> Save Approval Decision -> Approved for Social?
                approved -> Build Social Post (full announcementText as storyText)
                  -> Get Story Template (blank 9:16 Premuda photo/white panel)
                  -> Render Story Image -> Upload Story Media to WP
                  -> FB TEST unpublished photo -> FB photo Story
                  -> IG TEST Story container -> Wait/Check -> publish IG Story
```

WordPress mirrors current official notices separately from social approval. The 26 Nov Story test was supervised in the existing main workflow; **no final JSON export after the successful test is available**. The user removed `Social Publish Enabled?`/`publishMode`; the last reviewed export still had an `HTML` mock pin, the schedule disabled, and disconnected older production feed nodes. Do not infer the canvas is ready for automatic production publication.

## What is verified / what remains

- **Verified by user:** successful supervised main-flow TEST Stories on both Facebook and Instagram and WordPress status-page update (26 Nov). Earlier feed-post E2E and official live TP Line source smoke test (22 Nov) are historical successes.
- **Next:** replace Gmail approval with Telegram (Approve/Reject, timeout, authorized chat), keeping Gmail fallback until tested; regression-test unchanged, unrelated, `NOTICE_REMOVED`, updated and fresh-after-removal cases; test long notice fit and partial one-platform failures; simplify disconnected nodes; then intentionally switch to real Premuda accounts.
- **Still unverified:** full retry/idempotency, long/multiline visual fits, Telegram approvals, the final published n8n revision, unattended schedule, and production Story posting.
- **Operational caveats:** synthetic `HTML` pin and real WP page/event table can affect public state; restore live snapshot and page after tests. Verify IG wait unit in Seconds, credential token validity and account IDs before switching from TEST.

## Security / publishing rules

**Never commit raw n8n exports, Meta access tokens, webhook URLs/IDs, private email addresses or credential payloads.** Historical chat exposure of some Facebook Page tokens requires checking revocation and rotating affected credentials; no secrets belong in this repository. If publishing the repository openly, scrub all execution/account metadata first.

**Current connected publisher targets must remain TEST-only** until an explicit production cutover. `Social Publish Enabled?` and `publishMode` were removed by the user during the Stories migration; neither provides a safety switch now. Keep human approval and verify FB/IG account IDs and tokens before running. TEST Stories are publicly visible; label mock content. Never publish fictional sailing details on the real Premuda profiles.

For the next exact steps, read [context/next-session.md](context/next-session.md).
