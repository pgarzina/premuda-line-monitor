# Premuda Line Monitor (Stanje linija)

A small n8n Cloud project to monitor transport disruption notices affecting **Premuda**, starting with TP Line's catamaran **9401** and later Jadrolinija's ferry **401**. The goal is to give residents and visitors timely, source-linked updates on `premuda.hr` and community channels.

> **Current stage (2026-11-06):** Working n8n **prototype** for fetching TP Line status page text, Jev classification, deduplication on a whole-page hash, Gmail approve/reject, and recording decisions in an n8n Data Table. **Not production-ready; not scheduled/publishing publicly.**

## Where to start

- **[BACKLOG.md](BACKLOG.md)** — MVP blockers and enhancements, with checkboxes.
- **[context/README.md](context/README.md)** — project history and detailed handoff material, reconstructed from the ChatGPT build conversation.
- **[context/requirements.md](context/requirements.md)** — user goals, scope and constraints.
- **[context/workflow.md](context/workflow.md)** — nodes, field mappings, inputs, and exact expressions.
- **[context/decisions.md](context/decisions.md)** — architectural decisions and trade-offs.
- **[context/testing.md](context/testing.md)** — verified outcomes and test fixture notes.
- **[context/conversation-history.md](context/conversation-history.md)** — chronological summary of our work so far.
- **[context/next-session.md](context/next-session.md)** — precise next steps.
- **[workflow/generate-event-key.prototype.js](workflow/generate-event-key.prototype.js)** — current example JavaScript; its shortcomings are explicitly documented.
- **[fixtures/](fixtures/)** — historical excerpt and safe synthetic notice examples.

## Workflow (prototype)

```text
TP Line HTTP GET
  -> HTML Extract body text (pageText)
  -> IF contains "Premuda" OR "9401"
     -> Jev AI classification (low-confidence fallback)
     -> Generate eventKey (currently hashes whole page)
     -> Data Table: If row does not exist
     -> Data Table: Insert
     -> Gmail: Send and wait for approval
     -> Data Table: Update approvalStatus
```

## Safety and privacy

The real-world impact of publishing an inaccurate sailing status can be significant. Manual approval stays in place until line-specific event identity, freshness, parsing failure detection, and an explicit test-data publishing block have been implemented and verified. Never equate the absence of a notice with confirmed resumption.

**Do not commit** n8n credentials, OAuth tokens, secrets, API keys, private email addresses, access to the Viber Community, or full workflow exports without sanitizing them first. The materials in this repo are written as a **project handoff**, not a verbatim export of personal chats.

## Sources

- TP Line status page: https://www.tp-line.hr/hr/stanjelinija
- Jadrolinija traffic status: https://www.jadrolinija.hr/hr/obavijesti/stanje-u-prometu/
- TP Line route 9401 timetable JSON (schedule, **not** real-time status): https://www.tp-line.hr/plovidbeni-red/9401.json
- WordPress publishing target (planned): https://premuda.hr/

## Scope disclaimer

This repository contains project context and test fixtures, **not** a runnable n8n export or production deployment. It documents the workflow currently configured in n8n Cloud and the validated steps up to 2026-11-06.