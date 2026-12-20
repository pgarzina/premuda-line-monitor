# Testing — 20 December 2026 checkpoint

| Case | Evidence | Result |
|---|---|---|
| Supervised main-flow WordPress + TEST FB/IG Stories | Owner report 26 Nov | PASS |
| Regular Telegram approve/reject/timeout | Earlier node tests and owner testing | PASS for tested cases |
| Live notice removal and unchanged run on new model | 13 Dec owner runs | PASS |
| Schedule / live source | 20 Dec execution list shows prior successful scheduled runs and failures around warning | Observed; not continuous reliability signoff |
| New possible_interruption warning extraction and NEEDS_REVIEW Telegram | Genuine 20 Dec operator warning, human approved, WordPress/snapshot updated | PASS supervised |
| Approved warning validates; unapproved warning and unknown status block | Local harness against exported JS (20 Dec) | PASS local |
| Manual approval flag retained in in-memory candidates; normal confirmed cancellation still prepares event | Local harness | PASS local |
| Manual/regular approved, regular rejected/timeout expressions and branch wiring | Static review and local expression evaluation of final export | PASS local |
| Production FB authorization failure | Live #1148, 401 OAuthException 190/467; snapshot updated, FB and IG not published | Observed failure |
| Dedicated PROD system user Page token / failed execution recovery | Owner replaced FB credential, retried current version, confirmed both production Stories | PASS supervised recovery |
| New manual-review reject/timeout end-to-end, confirmed interruption live regression, multiple candidates, partial publish recovery, long notice fit, approval freshness | No full evidence for changed flow | Not certified |

Do not run fake cancellations against production. The user confirmed both FB and IG production Stories after the retry, not an uninterrupted first pass. No further changes unless real issues arise. See [handoff](next-session.md).

---

## Historical testing checkpoints (superseded where conflicting)

# Testing — completed and remaining

## Latest result — 26 November 2026: Stories-only supervised E2E

| Test | Evidence | Result |
|---|---|---|
| Main n8n workflow with mocked TP Line interruption through WordPress and TEST Stories | User: “ok i got stories posted on both IG and FB, WP updated as well” | **PASS — supervised user-confirmed WordPress + TEST FB/IG Story delivery** |
| Story template rendering / WP media upload | Image-building nodes configured and a complete run delivered Stories | **Observed as part of successful E2E**; exact media response, rendered text fit and source URL were not supplied |
| Telegram approval, real Meta accounts, unattended schedule | No completed tests reported | **NOT TESTED / NOT LAUNCHED** |

**Scope note:** This confirms one controlled E2E outcome, not every property of the workflow. The last inspected export predates the successful final connections, and a synthetic `HTML` pin was present. Do not assume production-ready status.

### Next-session thorough regression batch (TEST accounts only)

- [ ] Configure Telegram approval with authorized chat and Approve/Reject; test approve, reject, timeout/error and Gmail rollback, without publishing to real accounts.
- [ ] Unchanged notice / same event key: no duplicate DB event, approval, media upload or Story.
- [ ] Unrelated operator-line change: `NO_RELEVANT_CHANGE`, no Premuda Story.
- [ ] New 9401 interruption → approval → exactly one WP update and one TEST Story on each network.
- [ ] Materially updated 9401 interruption → new event/approval and correct *updated* text; no duplicate old Story.
- [ ] Rejection/timeout → no social media side effects.
- [ ] `NOTICE_REMOVED` → refresh WP only, no Telegram/social, no invented restoration.
- [ ] New notice after removal → one new approved event, correct WordPress output, fresh TEST Stories.
- [ ] Test short/long/multiline Croatian notice rendering with white-panel visual preview; no clipping, missing dates or truncated restoration-time wording. Pause publishing for overflow rather than silently drop details.
- [ ] Simulate one-platform failure/timeout after the other succeeded; reconcile IDs and manually recover **only missing** destination, no blind full-workflow rerun.
- [ ] Remove pins, reconcile live snapshot, restore real WordPress status page, verify schedule, check TEST account IDs and credentials, clean stale nodes before production switch.

No exact-once guarantee exists for FB/IG Story publishing solely from deduped `eventKey`; compare actual Story/media status before retries. Synthetic TEST messages can be publicly viewed on TEST profiles.

## Historical latest verified results — 20–22 November 2026

## Prior feed-post E2E evidence (20–22 November 2026)

| Test | Evidence reported by user | Result |
|---|---|---|
| Synthetic 9401 notice extraction, changed resumption time and event deduplication | Jev returned `CANCELLATION_ADDED_OR_UPDATED`; existing event yielded `missingCount:0`; mock HTML text altered to generate new event | **PASS** for witnessed routes and dedupe |
| Full manual `Execute workflow` with **new synthetic notice** | User saw WP page updated, new FB TEST post and new IG TEST post, following Gmail approval | **PASS — end-to-end supervised** |
| Full manual `Execute workflow` with **live TP Line HTML** after unpin | User reported “everything worked as expected” with a real new operator notice | **PASS — user-reported live-source E2E**; individual response IDs and text not supplied |
| Individual `Execute step` on `Publish FB Post1` | FB published; WP builder and IG container appeared unexecuted despite valid input | **Expected branch scope**, **not evidence** of broken WP code |
| FB Meta permissions and token type | System User token obtained TEST Page token; debugger showed **Page** type; FB feed publish succeeded | **PASS for TEST publishing** |
| Unchanged live source, `NOTICE_REMOVED`, new interruption after removal | Not tested in last round | **THREE remaining tests — next session** |
| Safe partial-success retry, per-platform post ID persistence, production publishing | Not verified | **Open launch risks** |

### Next test order (supervised, no workflow redesign)

1. **Unchanged input:** full Execute workflow with unpinned current HTML and unchanged official source; expect `Has Page Changed? = false` and no new event, Gmail, WP rewrite or social post. If source changed meanwhile, this is not the unchanged case.
2. **`NOTICE_REMOVED`:** wait for genuine notice withdrawal or safely simulate it only after disabling schedule and backing up/restoring live snapshot/WP state; expect WP update, no Gmail or social, and **no claim that voyages resumed**.
3. **New interruption after removal:** unique real/test interruption → one new event → Gmail approval → WP/TEST FB/IG. Do not replay already-posted event; explicitly inspect published content, Meta responses and partial errors.

**Execution warning:** Use canvas **Execute workflow**, not node **Execute step**. A single-node execution can show green upstream and publish Facebook while skipping sibling Instagram and WordPress branches.

**Setup checks:** Preserve TEST FB Page `1417921358073660`, TEST IG `17841459939870477`, WordPress page `1569`, unpinned source for live test, schedule controlled manually, and Gmail approval. TEST/social pages are still publicly visible. Latest JSON after success has not been provided, so do not assert production settings from older exports.

---

## Historical test evidence — through 19 November 2026

## Latest verified outcome — 18 November 2026 (documented 19 Nov)

| Scope | Evidence | Result |
|---|---|---|
| **Facebook TEST publish** | User screenshot of **Premuda Monitor TEST** Page newly displaying the ferry TEST notice, link and hashtags | **PASS** (test page only) |
| **Instagram TEST publish** | User screenshot of **@premuda.monitor.test** profile with newly visible Premuda photo post | **PASS** (test profile only) |
| Initial Facebook POST attempt | n8n showed `Authorization failed ... session is invalid because the user logged out` using correct TEST Page URL | **FAILED initially; later successful post confirmed**. Token refresh/expiry method not independently supplied |
| IG TEST read/auth | Previously verified direct account `?fields=id,username` using assigned System User token | **PASS** |
| Main production social gate | Latest 18 Nov main JSON shows `Build Social Post.publishMode='dry_run'` and FB/IG on True only | **STRUCTURAL PASS**, production social not run |
| Full end-to-end mock source → dedupe → Gmail → both social posts | No such combined run supplied | **NOT TESTED** |
| Publish IDs, exact IG caption, duplicate retry / partial-success recovery | Not shown in supplied screenshots | **NOT VERIFIED** |
| WordPress page 1569 actual publication visibility and current deployed n8n revision | Not checked directly in current session | **NOT VERIFIED** |

**Significance:** The basic Meta publishing calls work against both TEST accounts. This does **not** prove social notifications are correctly triggered from source change events or that partial failures are safe to retry. TEST posts are publicly visible on TEST accounts; never rerun a successful publishing execution by default.

**Next validation:** review the working TEST publisher export without posting; build separate full-monitor TEST (manual trigger, mock TP Line input, isolated DB tables, TEST credentials, Gmail approval; no production WP), and run added/updated/unchanged/duplicate/rejected/removed/irrelevant scenarios. Preserve production `dry_run` until this passes and minimal publishing-state handling is decided. See [next-session](next-session.md) and [social-publishing](social-publishing.md).

---

## Earlier testing logs (historical)

## Latest evidence — 18 November 2026

**Source of workflow structure:** user-uploaded `Premuda - Line Status Monitor (5)(1).json`: 40 nodes, `active:true`, 30-minute interval, no pins/disabled nodes. This is **not** a live n8n API query. Detailed Meta setup: [social-publishing.md](social-publishing.md).

| Test | Evidence | Limit |
|---|---|---|
| Manual/scheduled TP Line fetch, baseline, unrelated page changes, deduped events | Previously user-tested; latest export contains official fetch and storage branches | No new supervised full-chain live interruption shown in this session |
| WordPress full-page replacement (target page 1569) | Previously user-tested update; latest source builder mirrored current TP Line notices | Actual WP Draft/Published status not verified from export |
| Gmail approval -> event `approvalStatus` -> `Approved for Social?` | Previous approved-event tests and connections in latest export | Pending events after Gmail failure may be stranded |
| Production Instagram token read and media-container `FINISHED` | `@premuda.hr` ID `17841480228342502`, image and caption accepted; status `FINISHED` | **`media_publish` NOT executed**; no production IG post |
| Facebook TEST Page access | Graph API Explorer `GET /me/accounts?fields=id,name,tasks` returned `Premuda Monitor TEST`, `1417921358073660`, with `MANAGE`/`CREATE_CONTENT` | Does not prove Page token in n8n or publish call works |
| TEST Instagram + FB asset linking | Meta Business Settings showed `@premuda.monitor.test` (`17841459939870477`) linked to `Premuda Monitor TEST` | Link alone does not grant API scope |
| Unified Login generated TEST token | Initially returned `data:[]`, or production IG ID; direct TEST-ID lookup failed | Repeated Unified Login generation not a reliable solution |
| Dedicated TEST System User | `Premuda n8n TEST` Employee, IG Content and app access; direct `GET /v27.0/17841459939870477?fields=id,username` returned correct TEST username | **READ access verified; Instagram publishing not yet verified** |
| Production social dry-run guard | Latest export: `Build Social Post.publishMode='dry_run'`, IF True -> both FB/IG, False -> none | Executing an HTTP POST node manually bypasses the gate |
| FB + IG live TEST feed posting | **NOT YET RUN** | Separate manual-only TEST workflow must be reviewed first |

**Open test hazards:** latest export's `Wait` node stores `amount:20` without a unit; explicitly set **Seconds** in TEST. No cross-platform post IDs / success tracking are stored in the event table. A retry after partial success can duplicate social posts, even if event ingestion dedupe is working. No stale-approval re-fetch.

### Next controlled evidence

1. Validate TEST Facebook token for Page `1417921358073660` and revoke/rotate any Facebook Page credentials exposed in the earlier chat.
2. Build/examine **TEST-only** manually triggered social workflow: fake approved event, obviously TEST caption, only TEST Page + IG IDs and creds, `publishMode:'live'`, 20-second IG Wait.
3. One deliberate post to each TEST account; verify returned published IDs and public TEST feed content. **Do not** use the real Premuda accounts.
4. Separately test full end-to-end mock monitor with **isolated Data Tables and no production WP writes**.

---

## Historical test evidence — 17 November 2026 and earlier

## Most recent test evidence — 17 Nov 2026

> The entries below this heading are an archive of earlier prototype tests; the **current** structure is described in [workflow.md](workflow.md) and the [Flow Guide](../docs/FLOW_GUIDE.md). Evidence is reported by the user unless explicitly identified as an exported property.

| Test | Result | Important limit |
|---|---|---|
| Live TP Line HTML `section.content` | **PASS** | Extracted no-notice page text |
| Baseline resync and `Compare Snapshots` | **PASS** (`unchanged`) | Manually set matching pageText/hash, not automatic first baseline |
| 30-minute Schedule Trigger | **PASS** by user report | Triggered real execution ending `Has Page Changed? → false`; export still says `active:false` and retains extra interval |
| Batch event-key deduplication and read-back | **PASS** earlier synthetic fixtures | Does not prove end-to-end real notice handling |
| Gmail approval → Save Approval Decision | **PASS** one synthetic event, correct row and full row output | Initially saved `\napproved\n`; later fixed exact expression |
| IF `Approved for WordPress?` → previous HTML builder | **PASS** with corrected pinned event | Previous builder, not latest snapshot-matching builder |
| WordPress `Update a page` to page 1569 | **PASS**, remained Draft | Isolated test; source→approval→WP positive chain still pending |
| New `Build WordPress Content` using captured snapshot | **NOT TESTED positively** | Requires an actual new valid 9401 interruption (or controlled nonpublic full-chain fixture) |
| Public status page publishing | **NOT DONE** | Leave WordPress page Draft |

**Latest JSON structural audit:** `Premuda - Line Status Monitor(2).json` has 30 nodes, no pins or node-level disabled flags, both manual/schedule triggers wired, 30-minute rule **plus empty object**, `active:false` at export root; source code includes fail-closed interruption guard and exact pending-row approval update. Verified against export, **not** a direct n8n deployment state query.

**Operational risks to validate as real notices occur:** no auto email retry after snapshot checkpoint; stale approval can use old snapshot; multiple/multiline 9401 notices blocked or incompletely parsed; no-date event stored with key `unknown` but WP requires date; unexpected withdrawal throws for review. Manual source verification and draft-only pilot are deliberate safeguards, not proofs of reliability.

---

## Historical test log (November 3–16, 2026)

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
- [x] **Original deduplication regression:** 9401 unchanged in both pages with 9604 added to current page produced `NO_RELEVANT_CHANGE` in Jev (user confirmed).
- [x] Data Table lookup fixed: `Get Previous Snapshot` correctly found lineKey `TPLine-9401` (row ID 2); malformed empty-key row removed. Exact pinned HTML vs saved snapshot returned `unchanged`.
- [x] Snapshot lifecycle: after deleting rows, `first_snapshot` inserted baseline; later unrelated changes produced `changed` → Jev `NO_RELEVANT_CHANGE` → `Update Snapshot` updated an existing row (not an insert).
- [x] New 07.11.2026 synthetic 9401 cancellation while prior 06.11.2026 9401 notice remained: Jev `RELEVANT_CHANGE`.
- [x] `Prepare Premuda Event` produced expected notice-level event, after code was confirmed refreshed; `If Row Does Not Exist` passed it, and announcements table stored `TEST-TPLine-9401-07.11.2026-876cf02b`, `status=interrupted`, `approvalStatus=test`.
- [ ] **Next test:** rerun same pinned relevant-change HTML and verify duplicate blocked by `If Row Does Not Exist`. This has NOT been confirmed yet.
- [ ] Then test disappearance of 9401 notice as `NEEDS_REVIEW`, not proof of resumed service.
- [ ] After testing, unpin all synthetic data and implement safe *relevant-branch* snapshot persistence / event-level identity.

## Additional tests confirmed by user (12–13 Nov 2026 discussion)

- [x] Re-running the 07.11 synthetic `TEST-` event caused `If Row Does Not Exist` to suppress duplicate insertion.
- [x] Existing-event snapshot advance test: second identical run followed `Has Page Changed? = false`.
- [x] Two new 08.11 and 09.11 synthetic 9401 notices: `Prepare Premuda Event` emitted 2 items; `Insert Premuda Event` stored both. Snapshot updated and next identical run followed false/unchanged path.
- [x] Parallel `If Event Already Exists` check was observed passing after insertion; disconnected that branch to avoid relying on nondeterministic check/write order.
- [x] `Collect Premuda Events` returned one item with `eventCount=2` for 10.11 and 11.11 notices.
- [x] `Get Stored Premuda Events` returned 9 stored TP Line 9401 records.
- [ ] `Find Missing Premuda Events` Code node was proposed, **not yet confirmed tested**.
- [ ] Verify mixed new/existing batch, all-existing batch, partial insertion failure, and complete re-read before snapshot advancement.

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
