# Testing — completed and remaining

## Verified manual tests
1. TP Line real normal HTML extracted to `pageText` correctly; text said no notices currently published.
2. IF checked `9401` and returned false for normal page.
3. Pinned simulated 9401 cancellation text returned true.
4. First Code classifier returned `operator=TP Line`, `line=9401`, `status=cancelled`, `affectedDate=2026-11-03`, `requiresApproval=true`, `isSimulation=true`.
5. Jev classified example page content successfully in playground; one n8n response had `confidence: 0.93`.
6. Same simulated page repeated → exactly one Data Table row using `If Row Does Not Exist`.
7. New pinned sample generated different eventKey and sent Gmail approval email.
8. Gmail approval returned `data.approved=true` and a `respondedAt` timestamp. Update Row stored `approved`. Another test stored `rejected`.
9. IF filter expanded to `Premuda OR 9401`, with real normal page returning false.

## Semantic comparison test progress (6 Nov 2026)
- [x] `premuda_line_state` Data Table created, previous snapshot lookup returns empty initial item and first baseline saved.
- [x] Second execution compared to baseline and returned `unchanged`.
- [x] Jev second Choice node compared previous/current page text; adding only a 9604 cancellation produced `NO_RELEVANT_CHANGE`.
- [x] New simulated 9401 cancellation produced `RELEVANT_CHANGE`.
- [ ] **Next:** with 9401 unchanged in both pages and 9604 added only in current page, Jev must return `NO_RELEVANT_CHANGE`. Test by pinning Compare Snapshots output (no database mutation).
- [ ] Then test disappearance of 9401 notice as `NEEDS_REVIEW`, not proof of resumed service.
- [ ] After testing, unpin all synthetic data and implement safe snapshot persistence / event-level identity.

## Captured issues
- Auto mapping `isSimulation` not in schema → validation error (fixed by omitting extra field).
- Named node references need to match actual n8n names.
- Pinned HTML unexpectedly fed stale text until edited at correct node and workflow rerun.
- Literal "Copy" accidentally added to `approvalStatus` expression (fixed).

## Fixtures
- `../fixtures/normal-page-text.json`
- `../fixtures/simulated-9401-cancellation.json`
- `../fixtures/simulated-9401-plus-9604.json`
- `../fixtures/tp-line-wayback-2026-04-14.html`
The April 14 Wayback snapshot is an actual historical sample; the November 3 TEST cancellation is explicitly synthetic.

## Must-pass regression cases before production
| Case | Expected |
|---|---|
| No relevant notices | No approval, no publishing |
| Unrelated 9604 notice only | No approval for 9401 |
| 9401 cancelled | One approval candidate |
| Same 9401 notice seen again | No repeat notification |
| Add unrelated 9604 notice alongside same 9401 | **No repeat 9401 notification** |
| Two distinct 9401 sailings | Separate events only if identity differs |
| Cancellation changes to delay/resumption | Correct update, no assumption |
| Multiple conflicting notices | Manual review |
| Missing/empty or changed HTML | Monitoring failure alert |
| Low Jev confidence | Manual review / no auto-publish |
| Old approved announcement superseded | No stale publication |
| Any TEST/simulated input | Never published publicly |

Do not equate Jev numerical confidence with empirical accuracy. Keep original announcement, expected route, actual decision and review result during testing.
