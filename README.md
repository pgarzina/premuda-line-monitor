# Premuda Line Monitor (Stanje linija)

A lean n8n Cloud monitor for official disruption notices affecting **TP Line 9401 / Premuda**. It checks [TP Line's status page](https://www.tp-line.hr/hr/stanjelinija), deduplicates relevant notices, requests human Gmail approval, and prepares updates for the dedicated WordPress status page.

> **Current checkpoint — 17 November 2026:** **Supervised draft-only pilot**, not a public launch. The user confirmed that an actual scheduled execution reached `Has Page Changed? → false`. An isolated Gmail approval → Data Table update → HTML-builder test passed with synthetic input; a separate WordPress update successfully wrote to **draft** page ID `1569`. The **new** snapshot-matching HTML builder has *not* completed a positive, real TP Line 9401 interruption → approval → WordPress execution. Keep the WordPress page unpublished.
>
> **Export discrepancy:** The latest supplied n8n JSON (`Premuda - Line Status Monitor(2).json`, 17 Nov 2026) has **30 nodes**, both manual and scheduled triggers connected, no disabled nodes and no pinned data, but has `active: false`, while the user reports that the schedule did execute. Verify n8n's **actual active/published status in the UI**; do not infer it solely from the export. The schedule also still contains an extra empty interval object besides the 30-minute interval.

## Start here

1. [**Fresh-session handoff**](context/next-session.md) — current state, verified results, exact first checks and smallest safe path toward public launch. **Read this first.**
2. [**Visual flow guide**](docs/FLOW_GUIDE.md) — diagram and names of the connected nodes in the latest JSON export.
3. [**MVP plan**](MVP_PLAN.md) — launch gates and historical milestones; its **17 November 2026 checkpoint** supersedes older entries.
4. [**Backlog**](BACKLOG.md) — current short priority list, with nonessential work deferred.
5. [**Current workflow reference**](context/workflow.md) — real node mappings, status and limitations.
6. [**Testing evidence**](context/testing.md) and [**decisions**](context/decisions.md) — verified behaviors and tradeoffs.
7. [Effort log](TIME_LOG.md), [requirements](context/requirements.md), [conversation history](context/conversation-history.md) and [fixtures](fixtures/).

## Latest architecture

```text
Manual Trigger / Schedule Trigger (30-min target)
  -> HTTP Request (official TP Line)
  -> HTML (section.content -> pageText)
  -> Get Previous Snapshot (premuda_line_state)
  -> Compare Snapshots
  -> Has Page Changed?
      False: stop
      True: TypeSafe AI1 / Jev
        NO_RELEVANT_CHANGE -> Update Snapshot
        NEEDS_REVIEW -> Stop - Needs Review (error)
        RELEVANT_CHANGE -> Prepare Premuda Event
          -> Collect Premuda Events -> Find Missing Premuda Events
          -> Insert missing rows (premuda_line_announcements)
          -> verify complete batch -> guarded snapshot update
          -> Prepare Approval Candidates (new rows only)
          -> Approve Premuda Notice (Gmail Send and Wait)
          -> Save Approval Decision (only pending matching eventKey)
          -> Approved for WordPress?
             True -> Build WordPress Content (from captured approved snapshot)
                  -> Update a page (WordPress ID 1569, draft)
             False -> stop
```

The WordPress builder **replaces** the dedicated status page with **one approved Premuda interruption copied from the original scrape**. It intentionally blocks multiple Premuda notices, unsupported types, malformed approval data and mismatched source text. It does **not** mirror unrelated TP Line statuses, infer restored sailings or automatically refresh the page when a notice disappears.

## Launch status & safeguards

- **Verified:** real HTTP+HTML extraction, synchronized baseline, unchanged-page early exit, user-confirmed scheduled trigger, synthetic batch persistence and isolated Gmail approval/DB update, and a separate WordPress draft update.
- **Not yet verified:** complete positive source → deduplicated live event → approval → **new** HTML builder → WP draft run. There was no confirmed new 9401 notice at the last check.
- **Manual supervision required:** if Gmail fails after a `pending` event is inserted and the snapshot advanced, a fresh run will **not** automatically retry it. Check n8n failed executions and pending announcements; recover manually. Do not claim unattended reliability.
- **Freshness:** Gmail says to check the official notice before approving, but the builder uses the snapshot captured before email. A delayed approval could publish stale content; reviewer must recheck the source.
- **Schedule export:** clean the extra empty interval entry; confirm live activation in UI before declaring the deployment healthy. `active:false` in an export is not proof the user-observed scheduled run never happened.
- **Public page:** remain **Draft** until a genuine approved 9401 notice passes the full chain and is inspected.

## Safety, privacy and scope

This repository contains documentation, handoff notes, fixtures and some historical prototype files; **it is not a runnable sanitized workflow export**. Do not commit raw n8n JSON, OAuth or WordPress credential IDs, webhook identifiers, private email addresses, or execution data without careful sanitization. The uploaded 17 Nov export was reviewed locally but **not committed**.

**MVP scope:** one operator (TP Line), one route (9401), one status page and human approval. Jadrolinija 401, Viber, Facebook, Instagram, automatic error notifications, and sophisticated retry machinery are [Later](BACKLOG.md). Never treat “no notice shown” as proof that the sailing operates normally.
