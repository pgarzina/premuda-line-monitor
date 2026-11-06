# Next session — pick up here (6 November 2026)

## Exact current status

**We stopped just after a successful test event insertion.** The newer n8n snapshot/semantic comparison branch is working against *pinned synthetic* HTML. The original Gmail approval branch and WordPress publication remain disconnected from this test flow; do **not** activate production monitoring or publishing.

- HTML node: pinned simulated TP Line text. Latest relevant-change fixture kept prior 06.11.2026 notices for 9401 and 9604, then added `07.11.2026 - Olib - Silba - Premuda - Zadar - Plovidba u prekidu - 9401`.
- `premuda_line_state`: one row keyed `TPLine-9401`, an older baseline consisting of 06.11.2026 notices for 9401 and 9604. Any newer runs may have advanced it, so **inspect its current contents before testing**. A malformed row with empty lineKey (id 1) was deleted.
- `premuda_line_announcements`: test event successfully inserted with `eventKey = TEST-TPLine-9401-07.11.2026-876cf02b`, `status = interrupted`, `approvalStatus = test`. Earlier malformed test insertion was reported; inspect any other rows and clean up only after checking them.
- `Prepare Premuda Event` Code node now emits a `TEST-` prefixed notice-level event key and `approvalStatus = test`. Its `isSimulation = true` is **not** stored in the announcements table because that column does not exist.
- The **last requested check was NOT yet confirmed**: run the identical pinned input again and verify `If Row Does Not Exist` blocks a duplicate and the table still has one row for that exact event key.

## Start here — next 3 steps

1. **Verify event dedup:** Keep pinned HTML unchanged, original Gmail/WordPress branches disconnected. Execute the snapshot branch. Until the relevant-branch snapshot is advanced, expect `Compare Snapshots = changed`, Jev `RELEVANT_CHANGE`, same `TEST-` event key, and `If Row Does Not Exist` to emit **zero items**. Verify no second row with the same eventKey.
2. **Design safe snapshot advancement:** `NO_RELEVANT_CHANGE` already leads to `Update Snapshot`. For `RELEVANT_CHANGE`, advance `premuda_line_state` **only after durable event handling** (inserted OR already-known duplicate), with appropriate handling for errors and multi-event pages. A blocked duplicate emits no item, so it needs an explicit route to avoid re-running Jev on every poll. Do not advance snapshot if a new event failed to persist. Preserve review path for uncertain changes.
3. **Test edge cases before any Gmail/publication reconnect:** notice removed without explicit resumption (manual review), changed status/corrected notice, multiple 9401 notices, missing date/time/direction, invalid extraction, first snapshot containing an active Premuda notice. Current new-notice extractor throws on removals, which is intentional fail-closed in this prototype, but proper review routing is missing.

## Nodes and tables

`HTML` → `Get Previous Snapshot` (Get, lineKey = `TPLine-9401`, Always Output Data) → `Compare Snapshots` → `Is First Snapshot?` (true → Insert Row into `premuda_line_state`) / false → `Has Page Changed?` (false → end; true → `Jev - Detect Relevant Changes`).

Jev outputs:
- `NO_RELEVANT_CHANGE` → `Update Snapshot`, match `lineKey = TPLine-9401`, map `pageText`, `pageHash`, `lastCheckedAt` from `$('Compare Snapshots').first().json`.
- `RELEVANT_CHANGE` → `Prepare Premuda Event` → `If Row Does Not Exist` (match eventKey) → announcements Insert. **Snapshot advancement NOT wired on this route.**
- `NEEDS_REVIEW` not yet safely handled.

Code preserved at `workflow/compare-snapshots.prototype.js` and `workflow/prepare-premuda-event.test.js`. Old `workflow/generate-event-key.prototype.js` represents legacy logic and is not suitable for the newer branch.

## Safety / production checklist

- Keep original full-page hash → original Gmail approval branch disconnected; it can generate false duplicates when an unrelated route changes.
- Don't publish or approve pinned synthetic events. `TEST-` prefix and `approvalStatus=test` are labels, **not** a reliable enforced publishing block.
- Once done testing, **unpin HTML**, remove/segregate synthetic event records, restore snapshot to a verified live TP Line baseline, and validate live extraction before enabling schedule. A first snapshot with an ongoing 9401 alert must not silently suppress notification.
- WordPress draft `stanje-linija` exists; n8n WordPress Page Get/Update was tested, but publishing is not connected.
- Longer-term: distinguish incident identity from notice version/sailing, add staleness/failure monitoring, manual review and source-linked approvals.

**User preference:** Work node-by-node with one focused test at a time; avoid unnecessarily redesigning full-body HTML extraction.
