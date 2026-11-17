# Current n8n workflow reference — 17 November 2026

**Source reviewed:** user-provided `Premuda - Line Status Monitor (5).json`. This is a **static export**, not a claim about live n8n state. **31 nodes (30 operational + 1 sticky note), no pins, no disabled nodes, exported `active:false`**. All user-reported main scenario tests passed against a mock source; live scheduled behavior after rewiring is unverified.

**Product decision:** Keep Jev classification name `NOTICE_REMOVED`. Sync WordPress **only when 9401/Premuda notices change** (added, updated, removed). Social notifications will be **cancellation added/updated only**, after approval. A notice disappearing must not be announced as a restored sailing. Keep WordPress and social independently controlled.

## Source, comparison, route selection

- Manual Trigger → **`Mock HTTP Request`** (`https://premuda.hr/stanje-linija-default/`) → `HTML` (`section.content`) → `Get Previous Snapshot` → `Compare Snapshots` → `Has Page Changed?` → `TypeSafe AI1`.
- **BLOCKER:** `Schedule Trigger` is disconnected, as is official TP Line `HTTP Request1` (`https://www.tp-line.hr/hr/stanjelinija`). Reconnect both Manual and Schedule Trigger to the real source before launch; isolate/mock testing safely.
- Schedule Trigger retains an extra empty interval `{}` after the 30-minute interval; remove it.
- `Compare Snapshots` refuses missing baseline or empty current extraction, normalizes whitespace and outputs previous/current page text, pageHash, comparison, checkedAt. Its `first_snapshot` branch is unreachable under current guard; existing baseline is required.
- Jev routes: output 0 `CANCELLATION_ADDED_OR_UPDATED` → event storage; output 1 `NOTICE_REMOVED` → WordPress builder; output 2 `NO_RELEVANT_CHANGE` → `Update Snapshot`; output 3 `NEEDS_REVIEW` → `Stop - Needs Review`. Unchanged page stops before Jev.

## Event persistence and social approval

- `Prepare Premuda Event` extracts *new/modified* newline-delimited Premuda/9401 interruption notices, rejects removals/unsupported wording, computes notice-text-hash eventKeys and generates `pending` interruption candidates. Works with new/updated notices, not removals.
- Existing sequence remains: `Collect Premuda Events` → `Get Stored Premuda Events` → `Find Missing Premuda Events` → `Has Missing Premuda Events?` → optional insert → `Get Stored Premuda Events (Verify)` → `Verify Complete Premuda Batch` → `All Premuda Events Stored?` → `Snapshot Update Guard` → `Safe to Update Snapshot?`.
- Already stored keys correctly take the False (no missing) route to verification; `Prepare Approval Candidates` returns no items when `missingEvents=[]`. A previously approved identical event will not resend Gmail. Updated text normally generates a new key.
- `Safe to Update Snapshot?` True currently fans out to **three destinations**: `Prepare Approval Candidates`, **direct `Update Snapshot`**, and `Build WordPress Content`. The direct snapshot edge is **unsafe** and must be removed before scheduling.
- `Prepare Approval Candidates` → `Approve Premuda Notice` (Gmail sendAndWait) → `Save Approval Decision` → `Approved for Social?` (True unconnected: FB/IG not implemented). Approval email still refers to publishing on premuda.hr; update wording to social publication.
- Pending approval recovery limitation: `Prepare Approval Candidates` considers only *missing/new* events; after a stored pending event and failed Gmail, normal reruns will not re-send approval. This matters before unattended social posting.
- `Snapshot Update Guard` checks verified batch and event fields, but **does not establish provenance** of the fetched page. Tests from Mock HTTP Request produce normal-looking `TPLine-9401-` keys. Keep test traffic away from public publication.
- `Safe to Update Snapshot?` False currently has **no connection** (silent stop). Route to a visible error.

## WordPress synchronization

- `Build WordPress Content` uses `Compare Snapshots.currentPageText` (same execution), checks that content includes TP Line status headings, escapes HTML, filters each newline for `9401` or `Premuda`, and generates full replacement HTML: list of current 9401 notices or a neutral no-active-notices message; official source link and last source-check timestamp.
- `NOTICE_REMOVED` → builder directly. `Safe to Update Snapshot?` True → builder as well. `Build WordPress Content` → `Update a page` (WP page 1569) → `Update Snapshot`. WP node is enabled; page was previously reported **Draft**, but export alone cannot confirm its current published status.
- **BLOCKER:** Direct `Safe to Update Snapshot?` → `Update Snapshot` can advance baseline **before WP succeeds**, suppressing retry after WP failure. Remove direct edge. WP-success → snapshot remains.
- **Execution-order concern:** workflow setting `executionOrder:v1`. Gmail branch is placed above WordPress on the canvas and may run first and wait. Move the WordPress branch above the approval branch (or otherwise sequence WP first) so Gmail approval does not delay WP sync. Ensure WP does not depend on approval outcome.
- `NO_RELEVANT_CHANGE` → snapshot-only path is intentional: unrelated TP Line changes are recorded internally without touching WordPress.

## Immediate safe changes before reactivation

1. Disconnect direct `Safe to Update Snapshot?` True → `Update Snapshot`; retain `Update a page` → `Update Snapshot`.
2. Make WordPress update path execute *before* the Gmail sendAndWait branch for new cancellations (with executionOrder v1, canvas top-to-bottom ordering matters).
3. Wire `Safe to Update Snapshot?` False to a visible stop/error with guard reason.
4. Restore official HTTP source: connect Manual and Schedule Trigger to `HTTP Request1`; remove/disable mock from the live path, and remove empty Schedule Trigger interval.
5. Confirm WP page 1569 is still Draft and all test-only source/fixtures are isolated; change Gmail copy to say prospective social publication.
6. One supervised real-source no-change run, one WP-success snapshot run, and one deliberately failed WP write verifying **snapshot stays unchanged**. Check pending rows/failed Executions before scheduling.

## Verified versus pending

**User-reported controlled scenarios passed:** unchanged; unrelated route notice; 9401 cancellation added; updated/replayed cancellation; removed notice returning to normal; removed 9401 while other routes remain affected; duplicate event skip; WP draft behavior.

**Not established from JSON:** actual live website content validity during all tests; functioning scheduled official TP Line path (currently disconnected); resilience of WordPress failure → retry; no duplicate approval after partial email failure; safety of future automated FB/IG publishing.

See [visual guide](../docs/FLOW_GUIDE.md), [handoff](next-session.md) and [MVP plan](../MVP_PLAN.md). **Do not commit raw n8n export**; it includes account/credential/workflow metadata.
