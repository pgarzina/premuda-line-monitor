# Effort log — 20 December 2026 update

Stage: deployed supervised MVP with first production Stories verified after recovery. Sessions 26–29 Nov (Telegram, TEST/PROD branches and cleanup), 13 Dec (model replacement, live runs, cutover and docs), and 20 Dec (possible interruption handling, Telegram review and flag, static/local tests, production Meta system user/credential recovery, live Stories confirmation and handoff) occurred. No measured hands-on durations provided; do not invent additional hours or update historical estimates as if measured.

---

## Historical effort estimates

# Premuda Line Monitor — Effort Log

**Last updated:** 19 November 2026  
**Project start:** 3 November 2026  
**Stage:** Scheduled TP Line monitor + successful TEST Facebook and Instagram publishing; full monitor E2E pending  

## Estimated effort so far

| Metric | Value |
|---|---|
| **Estimated hands-on effort** | **10–20 hours** |
| **Planning midpoint (not measured)** | **~15 hours** |
| Period covered | 3–13 November 2026 |
| Elapsed calendar span | 11 calendar days inclusive |
| Directly measured timesheet hours | Not available |
| Confidence | Low: retrospective estimate, not clocked time |

**Important:** This is a *rough effort estimate*, reconstructed from project conversation activity and demonstrated n8n work, **not** a factual timesheet. Chat message gaps, Git commits and calendar time cannot reveal how long someone was actively working. The historical range is deliberately broad; it is not suitable for billing or precise productivity comparisons.

## Retrospective work sessions

| Approximate period | Estimated active time | What was done | Evidence |
|---|---:|---|---|
| 3 Nov | 1–2 h | Idea, channels, MVP scope, TP Line retrieval, first HTML tests | [Conversation chronology](context/conversation-history.md) |
| 4 Nov | 1–3 h | Jev routing, Data Table event keys and deduplication, Gmail approval prototype | [Conversation chronology](context/conversation-history.md) |
| 5–6 Nov | 3–6 h | Page/snapshot comparisons, unrelated-line testing, per-notice hashing, approval and WordPress tests, n8n troubleshooting | [Conversation chronology](context/conversation-history.md), [MVP plan](MVP_PLAN.md) |
| 12 Nov | 3–6 h | Batch persistence design, two-event test cases, workflow hardening and project documentation | [MVP plan](MVP_PLAN.md), [Session history](context/next-session.md) |
| 13 Nov | 2–3 h | Missing-event detection; 2-event insert/readback; complete-batch gate; all-existing path; mixed-case fixtures and tests | [MVP plan](MVP_PLAN.md), [Session history](context/next-session.md) |
| **Total estimated** | **10–20 h** | **Midpoint: ~15 h** | |

Notes: 5–6 Nov is grouped because precise per-day effort is unknown; recorded activity windows were intermittent. The estimate for 13 Nov is provisional until that work session is finished.

## Going forward — session log

When we work on this project together, update this log at a meaningful session boundary (ideally when the user says the session is over). Record a start/end time and break duration *if provided*, otherwise label the effort as **estimated**. Never silently count message-to-message waiting or elapsed overnight time as active work. A commit timestamp is evidence of activity, not its duration.

| Date | Session / work | Active time | Type | Notes |
|---|---|---:|---|---|
| 13 Nov 2026 | Historical baseline through four-event collection | Included in 10–20 h baseline | Retrospective estimate | Do not add separately to the total |
| 16–17 Nov 2026 | Approval chain, WordPress draft write, snapshot-based builder, schedule validation and latest export/docs review | **Unknown / not clocked** | User-reported activity | Added for chronology only; do **not** add invented hours to the historical 10–20 h estimate |

| 18 Nov 2026 | FB/IG Meta app setup, business portfolio + TEST assets, System User token, n8n social branch audit and GitHub handoff | **Unknown / not clocked** | User-reported activity | No time added to historical estimated effort; TEST publish not yet performed |

| 18 Nov 2026 (later) | Resolved FB test Page token/session error; published TEST FB notice and TEST Instagram photo | **Unknown / not clocked** | User screenshot confirmation | No invented duration; smoke test passed, full E2E remains pending |

### How to update totals

1. Keep the historical **10–20 h** baseline separate from future **logged sessions**.
2. When session duration is known, add it once to logged hours. When unknown, use an explicit estimate or mark unknown; do not invent a duration.
3. Show **estimated historical range + subsequent logged work**, and revise the estimate only when new evidence or user correction justifies it.
4. Update the date, task, evidence and cumulative total with each meaningful work session. Optionally split by planning, implementation, debugging, testing and documentation.

This file tracks **human project effort**, not n8n workflow runtime, CI execution time or GitHub commit count.
