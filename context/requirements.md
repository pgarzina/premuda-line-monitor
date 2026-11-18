# Requirements — Premuda Line Monitor

> **Implementation checkpoint (18 Nov 2026):** The current 40-node export includes official TP Line 9401 polling every 30 minutes, Jev four-way routing, per-notice deduplication, WordPress page 1569 sync, Gmail approval and FB/IG nodes behind **`publishMode:'dry_run'`**. Social announcements are intended only for **added/updated confirmed interruptions**, not notice removals. The separate TEST FB/IG assets are linked and a TEST Instagram System User token passed read-only API validation; **no live social post yet**. The original broad requirements and historical prototype paragraphs below are retained for context, not authoritative wiring. See [workflow.md](workflow.md), [social-publishing.md](social-publishing.md) and [next-session.md](next-session.md).

> **Implementation checkpoint (17 Nov 2026):** Original requirements below record the initial product vision and prototype choices, not every detail of the latest export. Current implemented MVP is **TP Line 9401 only**, 30-minute scheduled monitoring, `section.content` extraction, snapshot comparison → Jev relevance routing, per-notice deduplication, Gmail human approval, and WordPress draft page **1569** full-page replacement for one approved matching interruption. Historical full-`body` selector and upfront `Premuda OR 9401` IF are no longer the connected design. Scheduled unchanged run was user-confirmed; export `active:false` requires live UI verification. The current builder's real positive 9401→WordPress path is untested. Scope and safety requirements stay valid; see [current workflow](workflow.md) and [handoff](next-session.md).

## Problem
During bura, TP Line catamarans and Jadrolinija ferries can be delayed, cancelled or suspended, leaving people unable to travel between Premuda and Zadar. Operators publish notices on their websites. Društvo Premujana wants reliable community updates.

## Scope
- TP Line **9401**, serving Olib–Silba–Premuda–Zadar.
- Later Jadrolinija **401**, serving Premuda in the ferry itinerary.
- Detect cancellations, suspensions, delays, timetable changes, **explicitly confirmed** resumptions.
- Monitor public operator pages; retain source URL, announcement text, detection time, affected line/sailing where possible.
- Distribute through premuda.hr, Facebook, Instagram, and a Viber **Community** (bot feasibility/cost needs verifying).
- Start with manual approve/reject by email. Goal: selectively automate trustworthy cases after testing.

## Technical choice (MVP)
- n8n Cloud, scheduled polling target ~30 minutes (check plan quota before activating).
- HTTP Request fetches `https://www.tp-line.hr/hr/stanjelinija`. No separate disruption API was found in the Network tab; notice content was in the initial HTML.
- HTML node extracts full **body text**, avoiding reliance on site-specific CSS class names.
- IF: `pageText` contains `Premuda` **OR** `9401`.
- Pass full body to Jev (TypeSafe AI), which routes into Cancellation, Other change, No relevant notice, Needs review and confidence fallback.
- Jev playground samples looked correct; one observed confidence was 0.93 against provisional 0.90 threshold. Neither means proven accuracy.
- Data Table stores events and approval states; Gmail approval works with both decisions.

## Safety requirements
- Explicit source evidence; never infer a resumption merely because an alert vanished.
- No silent “all operating” on source or extraction failures.
- No public publishing of simulated or stale approved events.
- Avoid duplicate emails on unrelated additions/edits to the operator webpage.
- Keep human review for ambiguous multiple-notice, direction, departure, date or low-confidence cases.
- Validate fresh notices and line scope before publication.
- Do not store credentials, private identifiers, or production OAuth exports in Git.
