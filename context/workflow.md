# Current n8n prototype — working configuration

This describes a manually tested prototype, **not** a live production-ready workflow export.

## Flow
```
Manual Trigger -> HTTP Request -> HTML (body text)
                                 -> IF: Premuda OR 9401
                                     false: end
                                     true: Jev AI route
                                         Cancellation -> Generate eventKey (Code)
                                           -> Data Table: If Row Does Not Exist
                                           -> Data Table: Insert Row
                                           -> Gmail: Send and Wait for Approval
                                           -> Data Table: Update Row
                                         Other change / Needs review / Fallback:
                                           not yet connected to finished handling
```
All branches and failure behavior require review before activating a recurring schedule.

## HTTP Request
- Method GET
- URL: `https://www.tp-line.hr/hr/stanjelinija`
- Response: text/html exposed in JSON property `data`.

## HTML node
- Operation Extract HTML Content
- Source JSON, property `data`
- Extraction key `pageText`
- CSS selector `body` (generic)
- Return: Text
- Skip selectors `script, style, nav, footer` (prototype)
- Full text forwarded to Jev; user chose not to bind to TP Line's CSS classes.

## IF
Two string `contains` conditions joined with **OR**:
- `{{ $json.pageText }}` contains `9401`
- `{{ $json.pageText }}` contains `Premuda`
Live response with no Premuda or 9401 matched **false**. Current check is case-sensitive depending on node settings; verify against real variations.

## Jev
- TypeSafe AI / Jev route item by System One question.
- Whole page body is passed as state `{{ $json.pageText }}`.
- Classify only explicit disruptions affecting TP Line 9401/Premuda.
- Prototype routes: Cancellation, Other change, No relevant notice, Needs review, plus low-confidence fallback.
- Confidence threshold ~0.90, observed 0.93; no statistical assurance.

## Generate eventKey Code
Original code reads `$('HTML').first().json.pageText`. Normalizes Unicode NFC, lowercases and collapses whitespace, computes a 32-bit FNV-style hash over the entire page, and builds `TPLine-9401-<affectedDate|unknown>-<hash>`. It extracts first `dd.mm.yyyy` date and hard-codes status `cancelled`, operator and line, so cannot yet correctly handle mixed notices. `approvalStatus` is `test` when text starts with `TEST`, otherwise `pending`. A sanitized source snapshot is at `../workflow/generate-event-key.prototype.js`.

## Data Table
Name: `premuda_line_announcements`.
Columns: string `eventKey`, `operator`, `line`, `status`, `announcementText`, `sourceUrl`, `approvalStatus`, and date `detectedAt`.

- `If Row Does Not Exist`: column `eventKey (string)`, value `{{ $json.eventKey }}`. No separate equals selector (equality implicit).
- `Insert Row`: map automatically after removing unexpected `isSimulation` field (otherwise "unknown column name isSimulation"). Manual mapping is an alternative.
- `Gmail Send and Wait for Approval`: requests approve/reject. Output looked like `{ "data": { "approved": true, "respondedAt": "2026-11-04T20:58:38.331Z" } }`.
- `Update Row`: match `eventKey` against `{{ $('Generate eventKey').first().json.eventKey }}` (node name must match) and set `approvalStatus` to `{{ $json.data.approved === true ? 'approved' : 'rejected' }}`.
- Don't accidentally copy a rendered button label such as "Copy" into a saved expression; earlier test produced `approved Copy`, later corrected.

## Notes / known limitations
- The Code node reads from a specifically named HTML node; edits to another upstream node may not affect its text.
- Pinned HTML test data caused unchanged eventKey despite changing intended text elsewhere. Update the actual pinned HTML output and execute the workflow from the beginning.
- A hash of the whole page creates duplicates when unrelated 9604 notices appear.
- Jev decision and stored `status` may diverge because the Code node hardcodes cancelled.
- Classifying the whole page has a risk when multiple announcements conflict; manual approval is essential.
- The currently archived TP Line HTML example has `<div id="slinija-items">` with per-notice `h3` and details, but v1 explicitly **doesn't** rely on the CSS structure.
- Never publish test approvals.
