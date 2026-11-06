// PROTOTYPE ONLY — n8n Code-node guidance, NOT production-safe.
// Runs once for all items. HTML node must be named exactly "HTML".
// Hashing the ENTIRE page means unrelated route notices change the key.
const text = $('HTML').first().json.pageText || "";

if (!text.trim()) throw new Error("No announcement text found");

const normalized = text.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
let hash = 2166136261;
for (const char of normalized) {
  hash ^= char.codePointAt(0);
  hash = Math.imul(hash, 16777619);
}
const fingerprint = (hash >>> 0).toString(16);
const match = text.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
const affectedDate = match
  ? `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`
  : null;
const isSimulation = text.startsWith("TEST");

return [{
  json: {
    eventKey: `TPLine-9401-${affectedDate || "unknown"}-${fingerprint}`,
    operator: "TP Line",
    line: "9401",
    status: "cancelled", // TODO: map from Jev classification
    announcementText: text,
    sourceUrl: "https://www.tp-line.hr/hr/stanjelinija",
    approvalStatus: isSimulation ? "test" : "pending",
    detectedAt: new Date().toISOString()
    // isSimulation omitted because it isn't a current Data Table column
  }
}];
