# Current n8n workflow reference — 17 November 2026

**Authoritative structural source:** user-uploaded `Premuda - Line Status Monitor(2).json` (read-only review). It has **30 nodes, including 1 sticky note**, **no pins**, **no disabled nodes**; manual and scheduled triggers both connect to `HTTP Request`. Export top-level `active: false` conflicts with user's confirmed scheduled execution and must be checked in live n8n UI. See the [visual guide](../docs/FLOW_GUIDE.md).

> This document **supersedes** older prototype descriptions with full-body extraction, the `Premuda OR 9401` prefilter, `first_snapshot` insertion, and a disconnected legacy Gmail branch. Those describe historical tests, not the exported active design.

## Source + comparison

- `Schedule Trigger`: every **30 minutes** configured, but the interval array is `[{"field":"minutes","minutesInterval":30},{}]`; **remove the extra empty object**. Schedule and manual trigger connect to same `HTTP Request`.
- `HTTP Request`: GET `https://www.tp-line.hr/hr/stanjelinija`.
- `HTML`: Extract HTML Content, CSS `section.content`, output key `pageText`, skip `script, style`.
- `Get Previous Snapshot`: Data Table `premuda_line_state`, filter `lineKey=TPLine-9401`, limit 1, always output data.
- `Compare Snapshots`: rejects missing/empty baseline and missing/empty `pageText`; normalizes whitespace, calculates FNV-style pageHash, outputs `comparison` (`changed` or `unchanged`), `currentPageText`, `previousPageText`, `checkedAt`. Code still contains an unreachable `first_snapshot` branch; don't mistake it for working startup handling.
- `Has Page Changed?`: only `changed` follows Jev, `unchanged` stops.
- `TypeSafe AI1` (Jev): compares previous/current pages, routes `RELEVANT_CHANGE`, `NO_RELEVANT_CHANGE` (snapshot update only), or `NEEDS_REVIEW` (explicit error). Changes exclusive to other routes are ignored.

## Relevant 9401 event persistence

- `Prepare Premuda Event` uses **individual newline-delimited lines** containing `9401` or `Premuda`; `newNotices = current - previous` by normalized lines. Throws if no new relevant lines or if any lacks `plovidba u prekidu|ne plovi|otkazan`.
- Event key: `TPLine-9401-<DD.MM.YYYY|unknown>-<notice-text-hash>`. New events: `operator=TP Line`, `line=9401`, `status=interrupted`, `sourceUrl` official TP Line page, `approvalStatus=pending`, `detectedAt` ISO time.
- `Collect Premuda Events` builds one batch, checks unique eventKeys; `Get Stored Premuda Events` reads matching operator + line rows; `Find Missing Premuda Events` selects new ones.
- If missing: `Expand Missing Premuda Events` → `Insert Missing Premuda Events`. If none: skip insertion. Both routes → `Get Stored Premuda Events (Verify)` (`executeOnce: true`) → `Verify Complete Premuda Batch` → `All Premuda Events Stored?`. False throws `Stop - Incomplete Batch`.
- `Snapshot Update Guard` confirms complete/unique batch and expected pending/interrupted event shape. `Safe to Update Snapshot?` True fans out to snapshot writer and approval-candidate selection; False **silently stops**.
- `Update Snapshot` is a Data Table Update by `lineKey=TPLine-9401`, writes latest `pageText`, hash and checkedAt. Invoked from `NO_RELEVANT_CHANGE` or guarded relevant-change branch.

## Human approval and publication

- `Prepare Approval Candidates` selects only `Find Missing Premuda Events.missingEvents` (new records) from a verified batch. **Does not retry existing pending rows**.
- `Approve Premuda Notice`: Gmail `sendAndWait` with explicit Approve/Reject choice and Croatian email text urging live source verification. Email sends per new event.
- `Save Approval Decision`: Update `premuda_line_announcements` on **both** `eventKey = $('Prepare Approval Candidates').item.json.eventKey` and `approvalStatus=pending`; sets `approvalStatus` from `data.approved` to exact `approved`, `rejected`, or `needs_review`.
- `Approved for WordPress?`: passes only exact `approvalStatus=approved`.
- `Build WordPress Content`: Code node **Run Once for Each Item**; reads approved row from `$json` and original `$('Compare Snapshots').first().json.currentPageText`. Requires TP Line 9401, interrupted, approved, exact source, dated canonical eventKey, no conspicuous TEST copy, changed snapshot, exactly **one** newline-delimited Premuda notice and normalized text equality. Emits full HTML replacement page with source timestamp and stale-data disclaimer. **No historical table query or WordPress-page read.** Does not verify that official page remains the same after Gmail wait.
- `Update a page`: native WordPress Page Update, ID `1569`, Content field `={{ $json.content }}`; **enabled in export**. The actual page was reported Draft following the isolated write test.

## Operational constraints / recovery

- User confirmed a real **Schedule Trigger** invocation finishing at `Has Page Changed?=false` on 17 Nov; this verifies the no-change path but not the positive event→WP path. Export `active:false` is an unresolved metadata/live-state discrepancy.
- If Gmail fails after a pending event is inserted, the new snapshot can already be stored; the normal loop won't resend because new candidates are based only on `missingEvents`. During supervised pilot, manually inspect failed Executions and pending DB rows; recover the same event after rechecking source. No automated error alerts/retries.
- Unknown sailing date can generate `...-unknown-...` in storage but later **fails the WP builder's dated-key check**. Multi-notice/multiline, corrections, cancellations disappearing, delays/resumptions and stale approvals are conservative/manual-review cases.
- Pending approval can outlive current official page; the builder uses the captured snapshot, so manual freshness review before approval is essential. The WordPress page must remain **Draft** until the first real positive end-to-end event is verified.
- Stop switch: deactivate workflow or disable `Update a page` for publication. Scope deliberately limited to supervised TP Line 9401 MVP.

See [MVP_PLAN](../MVP_PLAN.md), [testing](testing.md), [decisions](decisions.md), and [next session](next-session.md).