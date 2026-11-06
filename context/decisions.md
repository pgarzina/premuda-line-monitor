# Decisions / ADRs

## ADR-001 — Full-body extraction accepted for v1
The user explicitly preferred robustness and simplicity over selectors such as `#slinija-items > h3.mt-1`. Feed readable `body` text to Jev. Revisit splitting when monitoring shows misclassification or duplicate issues.

## ADR-002 — Simple relevance prefilter
IF `pageText` contains `Premuda` OR `9401`; false ends workflow, true goes to Jev. Assumes operator names the relevant stop/route; monitor for false negatives.

## ADR-003 — Jev classification rather than regex-only routing
Jev TypeSafe AI route choices: Cancellation, Other change, No relevant notice, Needs review; low-confidence fallback ~0.90 (prototype). Playground success with entire text was encouraging but not statistically validated; preserve manual approval.

## ADR-004 — Human approval → selective automation
Gmail `Send and Wait for Approval` sends approve/reject and returns `data.approved`, `data.respondedAt`. Store decisions. Later enable auto-publishing only for verified line-specific cases, with kill switch, staleness checks and audit log.

## ADR-005 — Data Table for deduplication
`premuda_line_announcements` stores `eventKey`, `operator`, `line`, `status`, `announcementText`, `sourceUrl`, `approvalStatus`, `detectedAt`. `If Row Does Not Exist` uses equality implicit in column + value. Insert only new keys, then update approval.

## ADR-006 — Known weakness: entire-page hash
Current prototype hashes entire `pageText`, not the 9401 incident. If 9401 is cancelled at 08:00 and an unrelated 9604 cancellation is added at 09:00, the hash changes and an unnecessary second approval email can be sent. Before production, separate **incident identity** (operator + route + sailing date/time/direction) from **incident version** (specific change/status). Keep full-text Jev input if desired; make identity logic more selective downstream.

## ADR-007 — Safety-first publishing
No social or WordPress publication connected yet. Test fixtures must never publish even if an approval happens. No confirmation of resumed sailing just from an empty status page.

## ADR-008 — WordPress status page before social publishing
Next milestone is a **draft** `premuda.hr/stanje-linija` page and proof-of-connection using n8n's native WordPress Page Get/Update operations. Build central status surface first; connect actual approved data only after per-incident deduplication, status mapping, staleness and simulation checks work. Social/Viber become distribution channels pointing back to the status page.

## ADR-009 — Open-source release goal
Project is intended to become public once mature. Publish a **sanitized** n8n workflow JSON with fixtures and setup documentation, not live credentials or execution history. Choose license explicitly before publication.

## Rejected/deferred approaches
- Hard-coded announcement CSS selectors: fragile on site redesign.
- Browser automation: unnecessary when notices arrive in server HTML.
- Heuristic date splitting: tested idea, explicitly deferred by user.
- Viber automation: Community has potential integrations but bot/commercial availability must be checked; manual ready-to-copy message acceptable initially.
