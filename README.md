# Premuda Line Monitor (Stanje linija)

> 🗺️ [**Visual workflow guide — diagrams, data tables, and node-by-node flow**](docs/FLOW_GUIDE.md) — open directly on GitHub; diagrams render in the browser.\n
A small n8n Cloud project to monitor transport disruption notices affecting **Premuda**, starting with TP Line's catamaran **9401** and later Jadrolinija's ferry **401**. The goal is to give residents and visitors timely, source-linked updates on `premuda.hr` and community channels.

> **Current stage (13 November 2026):** Test-only n8n prototype with snapshot and semantic comparison, per-notice event deduplication, multiple-event insertion, and a new batch verification path in progress. Legacy Gmail approval and WordPress draft integration were separately tested but are **not connected** to the new branch. **Not production-ready; no recurring public publishing.**

> **MVP scope rule:** Don't overengineer. Ship the smallest safe, useful flow for **TP Line 9401 → manual approval → premuda.hr status page**. Nonessential features belong in [Later](BACKLOG.md). See the [MVP scope guardrails](MVP_PLAN.md) before adding nodes or features.

## Where to start

- **[MVP_PLAN.md](MVP_PLAN.md)** — canonical MVP scope, five milestones, launch acceptance criteria and exact next test.
- **[TIME_LOG.md](TIME_LOG.md)** — estimated project hours to date, assumptions, and a running log for future hands-on sessions.
- **[BACKLOG.md](BACKLOG.md)** — MVP blockers and enhancements, with checkboxes.
- **[context/README.md](context/README.md)** — project history and detailed handoff material, reconstructed from the ChatGPT build conversation.
- **[context/requirements.md](context/requirements.md)** — user goals, scope and constraints.
- **[context/workflow.md](context/workflow.md)** — nodes, field mappings, inputs, and exact expressions.
- **[context/decisions.md](context/decisions.md)** — architectural decisions and trade-offs.
- **[context/testing.md](context/testing.md)** — verified outcomes and test fixture notes.
- **[context/conversation-history.md](context/conversation-history.md)** — chronological summary of our work so far.
- **[context/next-session.md](context/next-session.md)** — precise next steps.
- **[workflow/generate-event-key.prototype.js](workflow/generate-event-key.prototype.js)** — legacy whole-page-hash implementation (not suitable for the new branch).
- **[workflow/compare-snapshots.prototype.js](workflow/compare-snapshots.prototype.js)** — newer snapshot comparison Code node.
- **[workflow/prepare-premuda-event.test.js](workflow/prepare-premuda-event.test.js)** — newer test-only Premuda notice extraction and event key Code node.
- **[fixtures/](fixtures/)** — historical excerpt and safe synthetic notice examples.

## Workflow (newer branch under test)

```text
TP Line HTTP GET -> HTML Extract body text (pageText)
  -> Get Previous Snapshot (premuda_line_state)
  -> Compare Snapshots
     first_snapshot -> Insert baseline (startup handling still needs work)
     unchanged      -> stop
     changed        -> Jev: relevant change for Premuda 9401?
        NO_RELEVANT_CHANGE -> Update Snapshot
        RELEVANT_CHANGE    -> Prepare Premuda Event (TEST-only)
                              -> Collect Premuda Events
                              -> Get Stored Premuda Events
                              -> [next: Find Missing Premuda Events]
        NEEDS_REVIEW       -> not safely handled yet
```

The older per-event Insert and Update Snapshot path was tested, including two events, but the newer batch flow must **re-query and verify all expected events** before advancing the snapshot. The original whole-page-hash Gmail approval branch stays disconnected. See [MVP delivery plan](MVP_PLAN.md) and [next session](context/next-session.md).

## Safety and privacy

The real-world impact of publishing an inaccurate sailing status can be significant. `TEST-` prefixes and `approvalStatus=test` alone do **not** enforce a hard publishing block. Manual approval stays in place until line-specific event identity, freshness, parsing failure detection, and an explicit test-data publishing block have been implemented and verified. Never equate the absence of a notice with confirmed resumption.

**Do not commit** n8n credentials, OAuth tokens, secrets, API keys, private email addresses, access to the Viber Community, or full workflow exports without sanitizing them first. The materials in this repo are written as a **project handoff**, not a verbatim export of personal chats.

## Sources

- TP Line status page: https://www.tp-line.hr/hr/stanjelinija
- Jadrolinija traffic status: https://www.jadrolinija.hr/hr/obavijesti/stanje-u-prometu/
- TP Line route 9401 timetable JSON (schedule, **not** real-time status): https://www.tp-line.hr/plovidbeni-red/9401.json
- WordPress publishing target (planned): https://premuda.hr/

## Scope disclaimer

This repository contains project context and test fixtures, **not** a runnable n8n export or production deployment. It documents the workflow currently configured in n8n Cloud and the validated steps up to 2026-11-06.