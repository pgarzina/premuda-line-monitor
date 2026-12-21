# Premuda Line Monitor

**An AI-assisted ferry disruption monitor for a small Croatian island.** It watches the official ferry operator's status page, detects new cancellations and possible interruption warnings affecting Premuda, keeps the island's website up to date, and asks a human to approve Facebook and Instagram Stories before social publication.

![n8n](https://img.shields.io/badge/n8n_Cloud-workflow-EA4B71) ![OpenAI](https://img.shields.io/badge/OpenAI-structured_extraction-412991) ![WordPress](https://img.shields.io/badge/WordPress-REST_API-21759B) ![Meta Graph API](https://img.shields.io/badge/Meta_Graph_API-FB%20%2B%20IG%20Stories-0866FF) ![Telegram](https://img.shields.io/badge/Telegram-approval-26A5E4) ![Status](https://img.shields.io/badge/status-MVP_deployed-brightgreen)

> **Status (20 December 2026):** MVP deployed and running every 30 minutes in n8n Cloud. The first real possible-interruption warning was approved in Telegram, mirrored on the website, and published to production Facebook and Instagram Stories after a successful credential repair and retry.

## The problem

When strong winds like *bura* or *jugo* hit the Adriatic, ferries to Premuda get cancelled. The operator ([TP Line](https://www.tp-line.hr/hr/stanjelinija)) posts a notice on its website, but islanders have to notice it, work out whether it affects line 9401, and pass it on quickly. I help run the island's community association and its website, [premuda.hr](https://premuda.hr), so I set out to automate that loop without ever risking a false "ferries are cancelled" (or "all clear") message.

## What it does

- **Monitors** the official status page every 30 minutes and cheaply skips unchanged snapshots.
- **Extracts** each notice into structured fields (route, date, interruption or possible-interruption status, resumption time, original wording) with an LLM, then **validates** the result with deterministic code.
- **Classifies** the change: new or updated cancellation, notice removed, no relevant change, or needs human review.
- **Deduplicates** events per notice, not per page, so an unrelated route update never re-announces an old Premuda cancellation.
- **Mirrors** the current official notices on the [Stanje linija](https://premuda.hr/stanje-linija/) page via the WordPress REST API.
- **Asks for approval** on Telegram, then renders the full notice onto a 9:16 Story template and publishes it to Facebook and Instagram.

## Architecture

```text
Schedule (30 min) -> fetch TP Line HTML -> compare with last snapshot
  unchanged -> stop
  changed   -> LLM structured extraction -> change classification
    NO_RELEVANT_CHANGE            -> save snapshot
    NEEDS_REVIEW                  -> Telegram review
                                     approve -> shared event processing below
                                     reject / timeout -> stop, retain snapshot
    NOTICE_REMOVED                -> update WordPress -> save snapshot
                                     (never infers that service has resumed)
    CANCELLATION_ADDED_OR_UPDATED -> validate -> dedupe -> insert -> verify
       -> update WordPress -> save snapshot
       -> Telegram approve / reject (reuse prior manual approval if present)
          approved -> render notice on Story template -> upload to WP Media
                   -> production publishing guard
                   -> Facebook photo Story + Instagram Story (container -> poll -> publish)
```

See the [flow guide](docs/FLOW_GUIDE.md) for the node-by-node diagrams and the [workflow reference](context/workflow.md) for exact wiring.

## Key engineering decisions

1. **A page change is not an event.** The first version hashed the whole page, so any unrelated edit looked like a new cancellation. Separating *source snapshots*, *notice events* and *publication attempts* fixed most of the early design churn.
2. **AI for messy language, code for invariants.** Hand-written parsing broke on a real multiline notice, so extraction moved to an LLM with a strict output schema. Deterministic code still checks mandatory fields, confirms the notice belongs to line 9401, builds stable event keys and refuses ambiguous output.
3. **The website shows current state; the database is history.** The WordPress page is fully replaced from the current official notices rather than appended to, and a removed notice is never announced as "ferries are running again".
4. **Humans approve social publishing.** A possible-interruption warning gets a manual Telegram review before event processing and website update; confirmed cancellations use the existing social approval step. Both reuse the same publishing path, with a guard against known test data.
5. **Stories, not feed posts.** Disruptions are short-lived, so they go out as Stories with the full original notice rendered on the image, while the website stays the permanent reference.
6. **Separate TEST assets from day one.** Dedicated test Facebook and Instagram accounts and clearly fake notices meant the whole pipeline could be exercised without ever misleading the community.

The full reasoning is in the [decision log](context/decisions.md) and [decision timeline](docs/DECISION_TIMELINE.md).

## How I built it

I designed and built this over about six weeks (3 November to 13 December 2026), then verified the first live Stories on 20 December, working iteratively with AI assistants for design reviews, debugging and documentation. I kept scope deliberately small: one operator, one line, one website, one approval channel. That surfaced the wrong assumptions early instead of after a speculative "complete" design.

Some of the hardest parts weren't code at all: Meta's business portfolios, System User and Page tokens, and permission scopes took longer than the publishing requests themselves. A retrospective with the full story is in [the blog draft](docs/blog/premuda-monitor-retrospective-draft.md).

## Repository layout

| Path | Contents |
| --- | --- |
| [`workflow/`](workflow/) | JavaScript from the n8n Code nodes (snapshot comparison, event keys) and an early test harness |
| [`fixtures/`](fixtures/) | Captured and simulated status pages used for testing |
| [`docs/`](docs/) | Flow guide, decision timeline and retrospective |
| [`context/`](context/) | Working notes: requirements, decisions, testing evidence, social publishing setup and the current handoff |
| [`MVP_PLAN.md`](MVP_PLAN.md) · [`BACKLOG.md`](BACKLOG.md) | Delivery plan and future work (more operators and lines, error alerts, retry and recovery) |

The n8n workflow itself lives in n8n Cloud. Raw exports are intentionally not committed because they contain credential references and private recipient IDs.

## Operations

- **Start here for maintenance:** [next-session handoff](context/next-session.md), the authoritative current checkpoint.
- **Known limitations:** one-candidate approval guard, no automatic recovery for pending or partial publications, a single Instagram readiness check, and no error-notification flow yet.
- **Testing:** see [testing](context/testing.md) for the regression matrix and evidence.

## Security

Secrets live only in n8n credentials. Never commit raw n8n exports, tokens, private recipient IDs, webhook identifiers or credential payloads, and never publish fake cancellations to real accounts. Historical docs describe superseded decisions; the 20 December handoff is authoritative.
