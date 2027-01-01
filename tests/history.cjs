const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { catalog, historySources, historyPhases, historyFlow, historyStudies } = vm.runInNewContext(
  ["data.js", "history.js"].map((file) => fs.readFileSync(file, "utf8")).join("\n") +
    "\n;({catalog,historySources,historyPhases,historyFlow,historyStudies})",
);
const byMushaf = new Map(catalog.map((s) => [s.mushaf, s]));
function verseNumbers(mushaf, refs) {
  const s = byMushaf.get(Number(mushaf));
  assert.ok(s, "Surah tidak ditemukan: " + mushaf);
  assert.match(refs, /^\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/);
  const numbers = [];
  for (const range of refs.split(",")) {
    const [start, end = start] = range.split("-").map(Number);
    assert.ok(start > 0 && end >= start && end <= s.verses, s.name + ":" + refs);
    for (let i = start; i <= end; i++) numbers.push(i);
  }
  return numbers;
}
function textFields(object, fields) {
  for (const key of fields) assert.ok(typeof object[key] === "string" && object[key].trim(), "Kosong: " + key);
}
function sources(ids) {
  const unique = new Set(ids);
  assert.equal(unique.size, ids.length, "Rujukan ganda");
  for (const id of unique) {
    assert.ok(Object.hasOwn(historySources, id), "Rujukan tidak ditemukan: " + id);
    const [label, url] = historySources[id];
    assert.ok(label.trim() && url.startsWith("https://"));
  }
}
assert.equal(historyPhases.length, 6);
let milestoneCount = 0;
for (const phase of historyPhases) {
  textFields(phase, ["title", "period", "summary", "bridge"]);
  assert.ok(phase.events.length);
  for (const event of phase.events) {
    milestoneCount++;
    textFields(event, ["title", "kind", "account", "lesson"]);
    assert.ok(event.refs.length);
    for (const [m, r] of event.refs) verseNumbers(m, r);
    sources(event.sources);
  }
}
assert.equal(historyFlow.length, 8);
assert.deepEqual(Object.keys(historyStudies).map(Number).sort((a,b)=>a-b), [1,68,73,74,81,96,111]);
historyFlow.forEach((step, i) => {
  assert.equal(step.mushaf, catalog[i].mushaf);
  textFields(step, ["title", "synthesis", "bridge"]);
  verseNumbers(step.mushaf, step.refs);
});
for (const [m, study] of Object.entries(historyStudies)) {
  textFields(study, ["status", "whenWhere", "contextSummary", "connection", "socialContext", "synthesis"]);
  const covered = [];
  for (const unit of study.units) {
    textFields(unit, ["title", "kind", "account", "tafsir", "language", "integration", "caution"]);
    covered.push(...verseNumbers(m, unit.refs));
    assert.ok(unit.sources.length);
    sources(unit.sources);
  }
  assert.equal(covered.length, byMushaf.get(Number(m)).verses);
  assert.deepEqual(covered, Array.from({length: covered.length}, (_, i) => i + 1));
  assert.ok(byMushaf.has(study.next.mushaf));
  const next = catalog[catalog.findIndex(s=>s.mushaf===Number(m))+1];
  assert.equal(study.next.mushaf, next.mushaf);
  assert.ok(study.units.every(u=>u.sources.every(id=>study.sources.includes(id))));
  textFields(study.next, ["title", "explanation"]);
  sources(study.sources);
}
assert.deepEqual(historyStudies[96].units.map(u=>u.refs).join(";"), "1-5;6-8;9-14;15-19");
assert.ok(historyStudies[96].contextSummary.includes("keraguan perawi"));
assert.ok(historyStudies[68].contextSummary.includes("bukan bukti sebab turunnya"));
assert.ok(historyStudies[73].whenWhere.includes("diperselisihkan"));
assert.ok(historyStudies[74].units[0].caution.includes("ayat 1–5"));
assert.ok(historyStudies[1].units[0].caution.includes("penomoran"));
assert.ok(historyStudies[111].whenWhere.includes("26:214"));
assert.ok(historyStudies[81].contextSummary.includes("hasan"));
assert.ok(historyStudies[81].units[1].caution.includes("bukan data prevalensi"));
assert.equal(Object.entries(historyStudies).reduce((n,[m,s])=>n+s.units.reduce((total,u)=>total+verseNumbers(m,u.refs).length,0),0),188);
assert.ok(historyFlow.every((step,i)=>i >= 7 || Object.hasOwn(historyStudies,step.mushaf)));
assert.ok(!Object.hasOwn(historyStudies,87), "Al-A‘la belum dikaji mendalam");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
for (const script of ["history.js?v=10.2", "history-ui.js?v=10", "app.js?v=10"]) {
  assert.ok(html.includes(script) && sw.includes(script), "Versi cache berbeda: " + script);
}
assert.ok(html.indexOf("history.js?v=10.2") < html.indexOf("history-ui.js?v=10"));
assert.ok(html.indexOf("history-ui.js?v=10") < html.indexOf("app.js?v=10"));
console.log("Lulus:", historyPhases.length, "fase,", milestoneCount, "tonggak,", historyFlow.length, "jembatan tema,", Object.keys(historyStudies).length, "surah mendalam. Seluruh rujukan ayat valid secara struktur.");
