// n8n Code node: "Prepare Premuda Event" — TEST ONLY, tested 6 Nov 2026.
// Input is the Compare Snapshots node. Run Once for All Items.
// This is not ready for production: handles new single-line notices only,
// not disappearance/withdrawal, corrected notices, multiline text or safe publishing.
const snapshot = $('Compare Snapshots').first().json;

const previousText = snapshot.previousPageText || "";
const currentText = snapshot.currentPageText || "";
const lineKey = "TPLine-9401";

const normalize = (text) =>
  text.normalize("NFC")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const getPremudaNotices = (text) =>
  text.split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => /\b9401\b|\bPremuda\b/i.test(line));

const previousNotices = new Set(
  getPremudaNotices(previousText).map(normalize)
);

const newNotices = getPremudaNotices(currentText)
  .filter(line => !previousNotices.has(normalize(line)));

if (newNotices.length === 0) {
  throw new Error(
    "Relevant change detected, but no new Premuda notice found. Manual review required."
  );
}

const hashText = (text) => {
  let hash = 2166136261;
  for (const char of normalize(text)) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
};

return newNotices.map(notice => {
  const date = notice.match(/\d{2}\.\d{2}\.\d{4}/)?.[0] || "unknown";

  const status = /plovidba u prekidu|ne plovi|otkazan/i.test(notice)
    ? "interrupted"
    : "needs_review";

  return {
    json: {
      eventKey: `TEST-${lineKey}-${date}-${hashText(notice)}`,
      operator: "TP Line",
      line: "9401",
      status,
      announcementText: notice,
      sourceUrl: "https://www.tp-line.hr/hr/stanjelinija",
      approvalStatus: "test",
      detectedAt: new Date().toISOString(),
      isSimulation: true
    }
  };
});
