# Project conversation chronology (reconstructed)

This is an operational summary of work completed together, **not a verbatim export** of the private chat.

## November 3, 2026 — Idea and scope
- Strong bura disrupted ferries and catamarans connecting Premuda and Zadar. Proposed n8n to check Jadrolinija and TP Line for cancellations and post to premuda.hr, Instagram, Facebook and Viber.
- User selected Viber **Community**, n8n **Cloud**, **cancellations + delays + changes + resumptions**, and **manual approval first, then reliable automatic publishing**.
- Identified TP Line status page `https://www.tp-line.hr/hr/stanjelinija`, Jadrolinija traffic status page, optional HAK cross-check.
- Proposed a WordPress status page in the future and ~30-minute polling to manage cloud execution quotas.

## November 3–4 — Fetch and first tests
- n8n HTTP Request fetched TP Line HTML into JSON property `data`.
- HTML Extract HTML Content was configured with source JSON `data`, CSS selector `body`, return Text, key `pageText`.
- Initial output contained page header and "Ako nema objavljenih obavijesti, sve linije trenutno plove prema redu plovidbe i nema očekivanih prekida." No relevant disruption in that response.
- IF `pageText` contains `9401`: false on live normal page; true when HTML output pinned to simulated `TEST - SIMULIRANA OBAVIJEST. ... Dana 03.11.2026. ... u prekidu ... 9401 ... Premuda`.
- First Code prototype classified cancellation, extracted affectedDate `2026-11-03`, and marked simulation.

## November 4 — Jev and Data Table
- Explored n8n TypeSafe AI / Jev "Route item by System One question"; user reported it working on complete page body. Initial confidence observed 0.93 with suggested low-confidence fallback 0.90.
- Created Data Table `premuda_line_announcements`, with eventKey, operator, line, status, announcementText, sourceUrl, approvalStatus, detectedAt.
- Generate eventKey Code used a normalized whole-page hash. First key for original test was `TPLine-9401-2026-11-03-598de3a3`.
- `If Row Does Not Exist` + `Insert Row` demonstrated only one row after repeated runs.
- One issue: auto mapping attempted to insert `isSimulation` (unknown column); fixed by omitting it from Code output.
- User learned that equals is implicit within the Data Table lookup operation.

## November 4 — Email approval
- Gmail Send and Wait for Approval delivered test emails and returned approved=true with respondedAt. Later reject also updated the Data Table.
- Data Table Update Row condition references `Generate eventKey` node; initially node name didn't match and caused "Referenced node doesn't exist".
- Switching the fixture from TEST to TEST 3 seemed to still dedupe until inspecting `Generate eventKey` showed old original TEST text: the HTML pinned data hadn't really been changed/used. Corrected and email was sent.
- Another issue: copied expression contained literal "Copy", resulting in `approved Copy`; user removed it, leaving correct approval statuses.
- End-to-end simulated flow verified: detection → classifier → duplicate check → insert → approve/reject email → status update.

## November 4–6 — Operational design refinement
- Added IF before Jev: `pageText` contains `Premuda` **OR** `9401`; normal page goes false and skips Jev.
- Investigated Wayback Machine for historical TP Line notices. User recovered snapshot from **April 14, 2026** showing three unrelated route cancellations (842, 9604, 9608) as separate `h3` blocks inside `#slinija-items`.
- User checked Chrome Network and confirmed live announcements are in the initial HTML, with no separate status API used.
- Considered per-notice CSS extraction and date-based splitting, but user preferred a leaner solution: HTML extract entire body text → IF Premuda or 9401 → Jev classify full text; refine only if actual problems arise.
- User spotted an important full-page hashing problem: 9401 cancelled, then an unrelated 9604 cancellation appears, changing the whole-page eventKey and potentially sending duplicate approval email. Logged as pre-production blocker, with proposed incident identity distinct from page version.

## Current state
- Working **manual tests** for expected branches, Jev, deduping identical page content, approval and rejection.
- No automatic polling or public publishing has been enabled.
- Source credentials and n8n project/workflow exports have **not** been committed.
- Next priority: robust per-incident identity without overcomplicating full-page extraction.
