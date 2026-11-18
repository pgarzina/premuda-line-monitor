# TP Line status HTML snapshots (v1–v4)

These are captured HTML snapshots of [TP Line — Stanje linija](https://www.tp-line.hr/hr/stanjelinija), supplied for **Premuda Line Monitor** classification/extraction tests.

## Versions

| Version | Captured `section.content` state | 9401 / Premuda notice? |
|---|---|---|
| [v1](v1/TP%20Line%20d.o.o..html) | Default page: no active notices displayed | No |
| [v2](v2/TP%20Line%20d.o.o..html) | Multiple other-route interruptions (e.g. 9808, 9807, 9604, 9608, 9406), including a restoration note | No |
| [v3](v3/TP%20Line%20d.o.o..html) | Other-route interruptions with follow-up details | No |
| [v4](v4/TP%20Line%20d.o.o..html) | Similar to v3 with an additional 9406 operational notice | No |

Each version retains the original filename and the full saved HTML structure. The saved files contain the original source HTML as provided, **except that the embedded third-party chat widget `data-api-key` value was replaced with `REDACTED`** before committing.

### What is intentionally excluded

The ZIP also contained `TP Line d.o.o._files/` folders with downloaded JS/CSS/fonts/images for the external TP Line website, plus macOS `.DS_Store` and `__MACOSX` metadata. These are **not included**: the monitor's HTML extractor only needs the page HTML's `section.content` section. Opening these snapshots in a browser may show missing styling or images because the dependent assets are absent.

### How to use

For n8n test runs, provide one of the HTML snapshots as the mock HTTP response, then let the normal `HTML` node extract `section.content`. They are especially useful for verifying **no-notice and unrelated-route** behavior. **None** of these four captured snapshots contains a 9401/Premuda interruption, so they do not on their own test a positive 9401 cancellation notification.

These snapshots reflect the source at the time of capture, **not the live current service status**. The original website's content belongs to TP Line; these copies are for internal testing and historical comparison.

See [workflow reference](../../context/workflow.md) and [flow guide](../FLOW_GUIDE.md).
