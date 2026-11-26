# Building an AI-Powered Ferry Disruption Monitor for a Small Croatian Island

> **DRAFT — November 2026.** A personal engineering retrospective. Not yet published as an article. Technical details and sequence are based on the project’s working notes and supervised tests through 26 November 2026. Production-social rollout and several final tests are still pending.

*How a simple “check a website every 30 minutes” idea turned into an exercise in event modeling, AI extraction, human approval, API permissions, and knowing when to throw away a design.*

## It started with the bura

Premuda is a small Croatian island in the Adriatic. When bad weather interrupts boat connections, a ferry cancellation is not just an inconvenient notification. It changes when people can get to the mainland, return home, or plan the next day.

In early November 2026, strong wind brought the familiar problem back into focus: official operators publish status updates, but islanders still need to notice the update, determine whether it affects Premuda, and share it quickly enough to be useful.

I help run the island’s community association and the website [premuda.hr](https://premuda.hr). As an engineering manager, I was also curious about how far I could take a useful automation using **n8n**, a few APIs, an LLM, and an iterative, AI-assisted development workflow.

The initial idea sounded almost trivial:

> Check the operator’s website, see if anything affecting Premuda has changed, and notify the community.

The first version did not stay simple for long.

## The first architecture: scrape, filter, classify, email

We started on **3 November 2026** with [TP Line’s status page](https://www.tp-line.hr/hr/stanjelinija) and **line 9401**, serving Premuda. Other services, especially Jadrolinija, were candidates for later integration, but trying to support everything at once would have slowed down the first working version.

n8n Cloud would fetch the official HTML about every 30 minutes. An HTML node would extract readable status text. A basic check for “Premuda” or “9401” would avoid unnecessary analysis. The relevant text would be classified, saved in an n8n Data Table, and sent for **Gmail approval** before anyone published a community notice.

That first prototype was valuable because it got the plumbing working: fetching, simulated notices, event storage, approval, and rejection.

But it hid some bad assumptions.

## Pivot #1: a page change is not a ferry event

The first event key came from hashing the complete status-page text. Identical page? No new event. Changed page? Potentially new event.

Then we spotted the obvious counterexample: suppose a cancellation affecting **9401** is already recorded, and TP Line adds an unrelated notice about another route. The entire page hash changes. Our system could treat the old Premuda cancellation as a new event and ask for another approval.

The fix was conceptual, not just a better hash function:

**The source page is a snapshot. The Premuda notice is an event. They are not the same thing.**

We kept snapshot comparison to detect changes cheaply, then built per-notice keys and an event-deduplication flow. By 12–13 November, the workflow was collecting events in batches, checking which ones were missing, inserting only those, rereading the table, and verifying completeness before advancing the snapshot.

It felt like more machinery than a small island monitor should need. But this was the minimum machinery required to avoid turning every unrelated website edit into another notification.

## Pivot #2: hand-written extraction had a breaking point

At first, JavaScript and text matching seemed appropriate. We could look for interruption phrases such as *plovidba u prekidu*, split the text into candidate notices, and extract a date or route.

Then a real-world notice broke the assumption that a cancellation fits on one line.

One test produced an error equivalent to:

> Unsupported notice type — manual review required: Windy … 19.11.2026 — ZADAR — PREMUDA — SILBA — OLIB …

The HTML extraction had surfaced content, but our downstream code was treating a multiline announcement as independent fragments. A change in the layout of the source page had become a parsing problem.

Around **19–20 November**, we made the most important architectural change in the project: we **replaced the brittle, code-heavy notice interpretation with structured AI extraction**.

The updated n8n workflow uses an **OpenAI-powered Information Extractor (GPT-5-mini in the tested workflow)** to turn the source into fields such as:

- affected line and route;
- notice date and interruption status;
- expected resumption date and time, when explicitly present;
- original source wording;
- previous versus current notices.

We did **not** hand the entire system over to an LLM.

**Jev/TypeSafe AI** still decides which kind of change we are looking at, using routes including **CANCELLATION_ADDED_OR_UPDATED**, **NOTICE_REMOVED**, **NO_RELEVANT_CHANGE**, and **NEEDS_REVIEW**. Deterministic code still validates mandatory fields, checks that the notice really belongs to 9401, generates stable event keys, and refuses ambiguous output.

That division of labor has become my favorite part of the architecture:

**Use AI to interpret messy human language. Use code to enforce invariants and control side effects.**

It also changed my thinking about “AI versus code.” The choice was not to eliminate code; it was to stop asking code to do the one job it was worst suited to do.

## Pivot #3: WordPress is the current state; the database is history

We initially considered appending new notices to the existing WordPress page. Another option was rebuilding the page from everything accumulated in the event Data Table.

Both felt plausible, until we asked what the website should actually mean.

A visitor opening [Stanje linija](https://premuda.hr/stanje-linija/) wants **the relevant official notices right now**, not a timeline of everything the monitor has ever stored.

So we switched to **full replacement** of the page content from the currently extracted TP Line notices. The event table remains useful for detecting what is genuinely new and deciding who needs approval. It is not the source of truth for the page’s current status.

We also separated two decisions that were initially tangled together:

- **WordPress** mirrors the latest relevant operator notices.
- **Social publishing** requires human approval for a newly added or materially updated interruption.

If a notice disappears, the page can change to reflect the absence of that notice. But the monitor must **not** automatically proclaim that ferries are sailing again. Removal of an announcement is not proof of service resumption.

That is less exciting than an automatic “all clear” message. It is also safer.

## The Meta integration was an education of its own

Once WordPress and approval worked, the next goal was posting to Facebook and Instagram.

There were separate complications: Facebook Pages, Instagram professional accounts, business portfolios, app permissions, system users, user tokens, Page tokens, and two different publishing mechanisms. Instagram needs a media container, a readiness check, and then a publish call. Facebook Page feed posting uses a different endpoint.

We created **dedicated TEST Facebook and Instagram assets** because a fake ferry cancellation on the real community accounts was unacceptable. A dry-run gate and disconnected production publishing nodes provided additional protection.

The first TEST posts finally appeared, but then Facebook’s credential expired. Fixing the expiry was not enough: Meta refused posting with a permissions error. The breakthrough was understanding that a **System User token** could list the Page and provide a separate **Page Access Token**, and that the Facebook feed-post node needed to use the latter with the required permissions.

I lost more time to token type and permission scope than to the actual publishing HTTP request.

And then came one of the most useful debugging lessons.

## Pivot #4: the workflow was not broken — I was running the wrong part of it

During a test, Facebook published successfully, while the WordPress builder and Instagram container showed no output.

We started looking at node connections. Was there a branch-routing issue? Did the WordPress JavaScript return an empty array? Had the AI extractor produced an unexpected shape?

It turned out I had clicked **Execute step** on the Facebook publishing node.

n8n had done exactly what I asked: run what was needed for *that node*. It had not run the sibling WordPress and Instagram branches. We were close to changing working logic to fix a non-bug.

Running **Execute workflow** from the main canvas changed the result entirely.

With a new synthetic 9401 interruption, the workflow updated WordPress, sent the approval request, and successfully published to both TEST social accounts.

On **22 November**, we unpinned the mocked HTML and ran it against an actual new TP Line notice. The full flow behaved as expected in that supervised test.

The lesson was painfully simple: **before changing the system, confirm what you actually executed.**

## What the working flow looks like

~~~text
Official TP Line status page
    ↓ (scheduled fetch; approximately every 30 minutes)
HTML extraction + source snapshot comparison
    ↓
OpenAI structured notice extraction
    ↓
Jev change classification
    ├─ No relevant change → update/checkpoint snapshot
    ├─ Notice removed → refresh WordPress only
    ├─ Needs review → stop for manual investigation
    └─ New/updated interruption
          ↓
      Validate + deduplicate + persist event
          ├─ Refresh WordPress status page
          └─ Gmail approve/reject
                 ↓ approved
             Dynamic Story template (full original notice text)
                    ↓
             Upload rendered image to WordPress Media
                    ↓
             TEST Facebook Story + TEST Instagram Story
~~~

The current milestone is **a successful supervised end-to-end test**, first with clearly marked synthetic data and then with a live operator notice. It is **not** a claim of fully unattended, production-ready delivery: some regression tests and operational safeguards are still outstanding.

## Pivot #5: persistent feed posts became short-lived Stories

The next change came from looking at the **output**, not the scraping or event detection. A permanent feed post for each ferry cancellation would pile up on Facebook and Instagram. Stories are a better format for time-sensitive service disruptions, while WordPress remains the persistent current-status destination.

I initially considered a generic Story with a link to the website. That wasn't good enough: someone seeing the Story should be able to read the **actual disruption announcement** without leaving Instagram or Facebook. This exposed a design tradeoff: Story APIs do not automatically render a feed-style caption onto the Story.

I chose **one reusable 9:16 template with a big blank white panel**, using a Premuda aerial photograph, and a simple n8n image-rendering step that overlays the complete original TP Line notice. No LLM paraphrasing or manual graphic design for each event. The rendered image is uploaded to WordPress Media, then provided to separate Facebook photo-Story and Instagram Story endpoints.

We tested this in the **existing main workflow** with the TEST social accounts and Gmail approval still intact. On **26 November 2026**, I confirmed both TEST Stories were posted and WordPress updated. That's the first supervised full Stories-only end-to-end success, **not** a claim of complete retries, long-text testing or unattended production readiness.

The next planned pivot is from Gmail approval to **Telegram mobile Approve/Reject**, with the working Gmail flow preserved as a fallback until it passes. After a proper regression suite (including removed notices, dedupe, rejection and partial publish failures), I want to delete stale nodes and only then switch to the real Premuda social accounts.

## What I would do differently

I would start with the distinction between **source snapshots**, **notice events**, and **publication attempts**. Treating those as one thing caused most of the early design churn.

I would keep the same bias toward a small first scope: one operator, one line, one website, one approval route. The early tests taught us far more than a speculative “complete” architecture would have.

I would still use AI for the messy extraction problem, but never as the sole authority to publish a disruption. Structured output, deterministic validation, explicit routing, and a human review step are not optional extras when the result affects real travel plans.

And I would make the test environment unmistakable from day one: fake notices labeled as fake, TEST social assets, and a clean boundary between exercising a publish API and announcing something to the real community.

This project was never really about building a complicated workflow. It was about learning where complexity was **necessary**, where our first assumptions were **wrong**, and when the best next step was to **delete an idea rather than add another node**.

For a small island, getting that right matters more than the elegance of the automation diagram.

---

### Project facts and editorial notes

- Project started **3 November 2026**; latest milestone covered here **26 November 2026**.
- **Actually implemented and supervised-tested:** live TP Line 9401 scrape; snapshots and event deduplication; OpenAI structured notice extraction; Jev routing; WordPress replacement; Gmail approval; TEST Facebook and Instagram feed publishing (earlier); subsequently dynamic-image **TEST Facebook and Instagram Story** publishing and WordPress update on 26 Nov.
- **Discussed, not implemented:** Telegram approval instead of Gmail; Jadrolinija and Viber integration; thorough Story regressions; unattended production-social rollout.
- Source material: [decision timeline](../DECISION_TIMELINE.md), [project chronology](../../context/conversation-history.md), [ADRs](../../context/decisions.md), [latest test evidence](../../context/testing.md), and [handoff](../../context/next-session.md).
- **Before publishing externally:** review wording and any sensitive operational details; add screenshots of a TEST workflow (with IDs/tokens/addresses blurred); choose whether to include a diagram; decide the final audience and publication channel. No private tokens or raw workflow exports are included in this draft.
