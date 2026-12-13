# Premuda Line Monitor (Stanje linija)

n8n Cloud monitor for **TP Line 9401 / Premuda**: compare official [operator status](https://www.tp-line.hr/hr/stanjelinija) snapshots, extract and classify notices, deduplicate events, mirror current notices in WordPress and request Telegram approval for Facebook/Instagram Stories.

> **13 December 2026 — MVP deployed.** Final export confirms active workflow, enabled 30-minute schedule, production Story branches connected behind a known-simulation-marker guard, TEST branches disconnected and no pinned data. Live NOTICE_REMOVED → WordPress update and subsequent unchanged run passed with GPT-6.1 Terra. Automatic scheduled execution and first genuine production FB/IG Stories remain to be observed; production credential checks deliberately deferred.

## Start here

- [Next-session handoff](context/next-session.md) — canonical checkpoint and next actions.
- [Workflow reference](context/workflow.md) · [Flow guide](docs/FLOW_GUIDE.md) · [Social publishing](context/social-publishing.md)
- [MVP plan](MVP_PLAN.md) · [Testing](context/testing.md) · [Backlog](BACKLOG.md)
- [Decision timeline](docs/DECISION_TIMELINE.md) · [Decisions](context/decisions.md) · [Conversation chronology](context/conversation-history.md)
- [Blog draft](docs/blog/premuda-monitor-retrospective-draft.md) (historical draft, not published) · [Effort log](TIME_LOG.md)

## Architecture

```text
Schedule (30 minutes) -> live TP Line -> HTML -> compare snapshot
  unchanged -> stop
  changed -> GPT-6.1 Terra structured extraction -> Jev classification
    NO_RELEVANT_CHANGE -> snapshot only
    NEEDS_REVIEW -> stop/error
    NOTICE_REMOVED -> WordPress -> snapshot (no Story, no inferred resumption)
    CANCELLATION_ADDED_OR_UPDATED -> validate/dedupe/insert/verify
      -> WordPress -> snapshot
      -> Telegram approval -> save decision -> approved only
         -> render full notice on Story template -> WP media upload
         -> PROD Publishing Guard -> FB photo Story + IG Story container/publish
```

TEST social branches remain in the main workflow for manual reconnection when troubleshooting. They do not isolate WordPress or data tables. Manual Trigger currently disconnected. No permanent feed posts. WordPress mirrors official notices independently of social approval.

## Operations

Keep the deployed MVP running; check n8n executions and manually verify the first genuine Telegram-approved Story on both production platforms. Known limitations: one-candidate approval guard, no automatic recovery for pending/partial publications, one IG readiness check, no error-notification flow. See the handoff for exact limitations and evidence.

## Security

Never commit raw n8n exports, tokens, private recipient IDs, webhook identifiers or credential payloads. Previously exposed tokens should be revoked/rotated; resolution unverified. Keep all secrets in n8n credentials. Never publish fake cancellations to real accounts; compare source before approval. Historical docs describe superseded decisions; the 13 Dec handoff is authoritative.
