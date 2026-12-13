# Next session — 13 December 2026: MVP deployed

**START HERE.** The TP Line 9401 MVP is published and active in n8n Cloud. Do not restart development or repeat TEST setup. The owner explicitly chose minimal changes and deferred Meta credential validation until real production use.

## Evidence and latest workflow

- Final uploaded export: `Premuda - Line Status Monitor (1)(4).json`, version `4fc57d34-d808-453d-9dac-b2a60a0b1f2a`; static review confirms `active:true`, enabled Schedule Trigger connected to official TP Line source every 30 minutes, timezone Europe/Zagreb, executionOrder v1, no pinned data. Manual Trigger is deliberately disconnected in this export. The raw export is not committed (contains account, credential and webhook metadata).
- OpenAI GPT-5-mini stopped working with deprecation error; switched to `gpt-6.1-terra` in OpenAI Chat Model. User ran the live workflow: Jev classified NOTICE_REMOVED and WP updated. Second run: Has Page Changed? false. No further model/prompt changes needed now.
- Telegram replaced Gmail; user tested approve/reject/timeout, and later reported additional tests worked. Authorized chat/approver configured; 60-minute wait. Decisions: approved/rejected/needs_review. Old Gmail and old feed publishing nodes removed.
- TEST FB/IG Stories + WordPress had passed supervised main-flow E2E on 26 Nov. Separate seven-node TEST and PROD Story branches now coexist; only PROD connected through PROD - Publishing Guard. Correct production account IDs, credential references, body parameters and node expressions checked statically; actual token validity and production publishing permissions NOT tested (owner chose to skip read-only requests).
- Simplified Build Social Post, retained validation and storyText; neutral media filename premuda-story.png; branded template points to official TP Line status URL. WordPress page 1569 mirrors current notices automatically, independently of social approval.
- Test announcement rows cleaned by owner; two historical rows remained at that checkpoint. Snapshot retained; live removal and subsequent unchanged execution confirmed synchronization. Actual current DB contents not independently inspected.

## Next session — minimal operational acceptance

1. Ask owner whether scheduled runs appeared in n8n Executions and whether any real cancellation occurred since launch. Inspect actual execution outputs if available. No need to simulate or republish a fake notice.
2. On first genuine new/updated 9401 interruption: verify Telegram message against official current source before approving; confirm WP, stored event/decision, FB Story and IG Story. If no cancellation yet, keep running and mark production E2E pending.
3. If authorization fails, verify credentials using read-only GET account lookup with the matching production bearer credential, then repair only the affected platform; verify already-published Stories before any manual retry. Never share tokens. Check revocation/rotation of previously exposed tokens; not confirmed.
4. Only address observed failures or a genuinely necessary improvement. Do not add Jadrolinija, HAK, Viber, retries, loops or new infrastructure in the MVP acceptance session unless the owner explicitly requests it.

## Known limitations (accepted for supervised MVP, not unattended reliability signoff)

- Telegram send-and-wait handles one approval candidate; the guard rejects >1 candidates **after** insert and potentially WP/snapshot update, so those pending rows may not be automatically offered again. Manual reconciliation required; if fixing later, move the guard before inserts/snapshot.
- Pending events stored before approval failure and rejected/timed-out events are not automatically reoffered; event dedupe is not per-platform publish idempotency. A failure on one platform may prevent the other branch or leave partial publication. No blind full-run retries.
- IG checks once after a 20-unit Wait (confirm Seconds in UI if troubleshooting); false branch unconnected. No error notification workflow. Check executions and manually reconcile failures; a successful execution alone does not prove IG published.
- Production simulation regex catches known markers only, not all fabricated content. It runs after shared WP/media writes. TEST branch selection isolates social destinations only; do not mock against the active production tables/page. Never approve stale or fictional announcements. Approval freshness is a manual source check.
- Snapshot and WP timestamps update on relevant changes (snapshot also on unrelated page changes), not on every unchanged scheduled run. The deterministic event signature does not encode every possible affected sailing/wording change; ambiguous material updates can fail closed.
- Raw workflow export contains private metadata; keep it locally and share only sanitized copies. Secrets stay in n8n credentials.

## End goal and scope

MVP: monitor TP Line 9401, mirror official notices in WordPress, human Telegram approval, transient FB/IG Stories only, dedupe. Production deployed 13 Dec; scheduled execution and first real production Story publication still need observed acceptance. Future: reliability improvements based on actual failures, Jadrolinija, improved status page, HAK, Viber (not committed scope or order).

See [workflow](workflow.md), [testing](testing.md), [social publishing](social-publishing.md), [MVP plan](../MVP_PLAN.md), [decision timeline](../docs/DECISION_TIMELINE.md). Work in grouped steps; avoid overengineering.
