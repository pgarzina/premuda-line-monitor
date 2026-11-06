# Premuda Line Monitor (Stanje linija)

A small n8n Cloud project to monitor transport disruption notices affecting **Premuda**, starting with TP Line's catamaran **9401** and later Jadrolinija's ferry **401**. The goal is to give residents and visitors timely, source-linked updates on `premuda.hr` and community channels.

> **Current stage (2026-11-06):** Working n8n **prototype** for fetching TP Line status page text, a newer Jev previous-vs-current semantic comparison, baseline snapshot storage and test-only per-notice event insertion. The older Gmail approve/reject branch was tested earlier but is disconnected from the newer branch. **Not production-ready; not scheduled/publishing publicly.**

## Where to start

- **[BACKLOG.md](BACKLOG.md)** — MVP blockers and enhancements, with checkboxes.
- **[context/README.md](context/README.md)** — project history and detailed handoff material, reconstructed from the ChatGPT build conversation.
- **[context/requirements.md](context/requirements.md)** — user goals, scope and constraints.
- **[context/workflow.md](context/workflow.md)** — nodes, field mappings, inputs, and exact expressions.
- **[context/decisions.md](context/decisions.md)** — architectural decisions and trade-offs.
- **[context/testing.md](context/testing.md)** — verified outcomes and test fixture notes.
- **[context/conversation-history.md](context/conversation-history.md)** — chronological summary of our work so far.
- **[context/next-session.md](context/next-session.md)** — precise next steps.
- **[workflow/generate-event-key.prototype.js](workflow/generate-event-key.prototype.js)** — legacy whole-page-hash implementation (not suitable for the new branch).\n- **[workflow/compare-snapshots.prototype.js](workflow/compare-snapshots.prototype.js)** — newer snapshot comparison Code node.\n- **[workflow/prepare-premuda-event.test.js](workflow/prepare-premuda-event.test.js)** — newer test-only Premuda notice extraction and event key Code node.
- **[fixtures/](fixtures/)** — historical excerpt and safe synthetic notice examples.

## Workflow (newer branch under test)

```text
TP Line HTTP GET -> HTML Extract body text (pageText)
  -> Get Previous Snapshot (premuda_line_state)
  -> Compare Snapshots
     first_snapshot -> Insert baseline
     unchanged      -> stop
     changed        -> Jev: relevant change for Premuda 9401?
        NO_RELEVANT_CHANGE -> Update Snapshot
        RELEVANT_CHANGE    -> Prepare Premuda Event (TEST-only)
                              -> If Row Does Not Exist -> Insert event
        NEEDS_REVIEW       -> pending safety handling
```

The original whole-page hash -> Gmail approval flow was tested earlier, but should remain disconnected during the semantic comparison tests. **Next:** confirm duplicate test-event suppression, then advance snapshots safely on the relevant-change path after durable event handling. See [next session](context/next-session.md).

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