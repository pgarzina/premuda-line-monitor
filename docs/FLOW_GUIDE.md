# Premuda Line Monitor — visual workflow guide

> **Reference:** latest user-provided n8n export, `Premuda - Line Status Monitor(2).json` (17 Nov 2026). **30 total nodes**: 29 operational nodes and one sticky note. It contains **no pinned data** and **no disabled nodes**. It shows both manual and scheduled triggers connected to `HTTP Request`. This is a **static export**, not a read of live n8n status.

## 1. Whole workflow

```mermaid
flowchart TD
  M["Manual Trigger"] --> HTTP["HTTP Request: TP Line"]
  S["Schedule Trigger: 30 min + extra empty interval in export"] --> HTTP
  HTTP --> HTML["HTML: section.content"] --> PREV["Get Previous Snapshot"] --> COMP["Compare Snapshots"]
  COMP --> CHANGED{"Has Page Changed?"}
  CHANGED -->|False| STOP["No change: stop"]
  CHANGED -->|True| AI{"TypeSafe AI1 / Jev"}
  AI -->|NO_RELEVANT_CHANGE| UP["Update Snapshot"]
  AI -->|NEEDS_REVIEW| REVIEW["Stop - Needs Review: error"]
  AI -->|RELEVANT_CHANGE| PREP["Prepare Premuda Event"]
  PREP --> COLLECT["Collect Premuda Events"]
  COLLECT --> STORED["Get Stored Premuda Events"]
  STORED --> MISSING["Find Missing Premuda Events"]
  MISSING --> HAS{"Has Missing Premuda Events?"}
  HAS -->|True| EXPAND["Expand Missing Premuda Events"]
  EXPAND --> INS["Insert Missing Premuda Events"]
  INS --> REGET["Get Stored Premuda Events (Verify)"]
  HAS -->|False| REGET
  REGET --> VERIFY["Verify Complete Premuda Batch"]
  VERIFY --> ALL{"All Premuda Events Stored?"}
  ALL -->|False| FAIL["Stop - Incomplete Batch: error"]
  ALL -->|True| GUARD["Snapshot Update Guard"]
  GUARD --> SAFE{"Safe to Update Snapshot?"}
  SAFE -->|False| HALT["Stop without explicit error"]
  SAFE -->|True| UP
  SAFE -->|True| CAND["Prepare Approval Candidates"]
  CAND --> GMAIL["Approve Premuda Notice: Gmail Send and Wait"]
  GMAIL --> SAVE["Save Approval Decision"]
  SAVE --> APPROVED{"Approved for WordPress?"}
  APPROVED -->|False| DONE["Not approved: stop"]
  APPROVED -->|True| BUILD["Build WordPress Content: one matched scraped notice"]
  BUILD --> WP["Update a page: WP page 1569"]
```

**The two snapshot branches:** `NO_RELEVANT_CHANGE` updates the last-observed source text without creating an event. `RELEVANT_CHANGE` persists/validates events, then fans out from `Safe to Update Snapshot?` to both `Update Snapshot` **and** Gmail approval selection. That fan-out is **not transactionally atomic**: if Gmail fails, the snapshot may already have advanced.

## 2. Data ownership

| Table | What it stores | Important fields |
|---|---|---|
| `premuda_line_state` | Last observed TP Line page snapshot for `TPLine-9401` | `lineKey`, `pageText`, `pageHash`, `lastCheckedAt` |
| `premuda_line_announcements` | Deduplicated notice history and human approval state | `eventKey`, `operator`, `line`, `status`, `announcementText`, `sourceUrl`, `approvalStatus`, `detectedAt` |

The WordPress builder **does not re-read either historical announcements or existing WordPress HTML**. It reads the approved Data Table row from `Save Approval Decision` and the captured `Compare Snapshots.currentPageText` in the **same execution**, checks that exactly one Premuda notice matches, and generates a **complete replacement page** with official source and scrape timestamp.

## 3. Main safety checks as exported

- `Compare Snapshots` requires a nonempty current extraction and an existing, nonempty baseline. Its leftover `first_snapshot` branch is **unreachable** because a missing baseline throws.
- `Prepare Premuda Event` extracts newline-delimited lines containing `9401` or `Premuda`, compares new lines with previous notices, and throws for zero new lines or non-interruption wording. **Multiline notices, withdrawals, corrections, delays and resumptions remain limited/manual-review cases.**
- `Find Missing Premuda Events` avoids duplicate event keys, `Insert Missing Premuda Events` stores only new ones, and `Verify Complete Premuda Batch` re-reads all expected event keys before snapshot update.
- `Prepare Approval Candidates` sends only **missing/new** event rows; already stored `pending` rows will not be emailed again by a normal rerun.
- `Save Approval Decision` matches **both** `eventKey` and `approvalStatus=pending`, and maps Gmail decision to `approved`, `rejected`, or `needs_review`. Isolated one-event test showed correct row association and full updated-row output.
- `Approved for WordPress?` accepts only exact `approved`. `Build WordPress Content` checks canonical eventKey with a **dated** notice hash, TP Line/9401/interrupted status, exact source URL, no obvious TEST content, `comparison=changed`, one scraped Premuda line, exact normalized match, interruption wording, and valid `checkedAt`. It outputs `content` and `sourceCheckedAt`.
- The builder returns a **single complete HTML page** per approved event, not an append or a live status check. If a second notice coexists, it fails closed at the builder **after** it may already have been stored/approved.
- `Update a page` uses expression `={{ $json.content }}` for WP page ID `1569`. **Node is enabled in this export.** Page was verified as Draft by user in a separate WordPress write test; JSON doesn't prove its current publication status.

## 4. Verified vs still unverified

**User-confirmed tests through 17 Nov 2026:** live status source extraction; manually synced baseline then `comparison=unchanged`; a scheduled execution returned `Has Page Changed? → false`; isolated synthetic Gmail Approve → correct Data Table row update; with corrected status, `Approved for WordPress?` True and earlier HTML builder worked; separate `Update a page` test wrote to WordPress without changing Draft status.

**Not verified:** an actual new real 9401 cancellation successfully running **all** connected steps through the latest snapshot-based `Build WordPress Content` and WordPress draft. No positive route→WP evidence yet. No unattended delivery guarantee.

## 5. Export findings to check in n8n UI

1. **Active-state mismatch:** export has `active: false`, yet user confirmed a scheduled run. Inspect the current n8n workflow toggle/published version and a fresh scheduled execution.
2. **Schedule interval anomaly:** `rule.interval = [{"field":"minutes","minutesInterval":30}, {}]`. Delete the trailing empty interval and save. Both triggers are properly connected.
3. **Pending-email loss:** snapshot and approval branches fan out after persistence; Gmail failure leaves `pending` data that won't be selected again via `missingEvents`. Supervised manual recovery only; check failed Executions and table.
4. **Staleness and single-notice scope:** approval can arrive much later than scrape, no post-approval re-fetch; reviewer must check current official source. Multiple Premuda notices, multiline notices, notice without a date, withdrawals and resumption are not end-to-end supported. `Snapshot Update Guard` false path silently ends.
5. **Publishing safeguards:** WP node is **enabled**, but keep **WordPress page Draft** until a real event passes the new builder. Don't activate public status page on synthetic data. Historical test records might still exist in the DB; they're not automatically re-read into WordPress by this design.

## 6. Supervised recovery and shutdown

For a failed Gmail send after an event was stored: locate the failed n8n execution and the exact `pending` event row, recheck the official TP Line page, then manually resume/re-feed the **same** event through an isolated approval path; don't insert a duplicate or expect the original snapshot to replay. Restore test links and remove pins afterwards.

**Emergency stop:** deactivate/unpublish the n8n workflow or disable the WordPress `Update a page` node. Before public launch, check the WordPress page status and run a real positive approval→Draft update.

See [the current handoff](../context/next-session.md) and [MVP plan](../MVP_PLAN.md).

---

*Historical diagrams and notes elsewhere in the repository may describe older disconnected prototype branches and are not authoritative for the 17 Nov export.*