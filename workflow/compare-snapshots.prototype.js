// n8n Code node: "Compare Snapshots" — prototype tested 6 Nov 2026
// Run Once for All Items. Reads HTML.pageText and Get Previous Snapshot input.
// Used with premuda_line_state, lineKey TPLine-9401.
const lineKey = "TPLine-9401";
const currentText = $('HTML').first().json.pageText || "";
const previous = $input.first().json;
const previousText = previous.pageText ?? null;
if (!currentText.trim() || !/STANJE LINIJA/i.test(currentText)) {
  throw new Error("TP Line page extraction looks invalid");
}
const normalize = (text) =>
  text.normalize("NFC").replace(/\s+/g, " ").trim();
const hashText = (text) => {
  let hash = 2166136261;
  for (const char of normalize(text)) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
};
const pageHash = hashText(currentText);
let comparison;
if (previousText === null) comparison = "first_snapshot";
else if (normalize(previousText) === normalize(currentText)) comparison = "unchanged";
else comparison = "changed";
return [{json:{lineKey,comparison,currentPageText:currentText,previousPageText:previousText,pageHash,checkedAt:new Date().toISOString()}}];
