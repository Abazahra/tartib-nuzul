const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const files = [
  "data.js",
  "study.js",
  "riwayat.js",
  ...fs.readdirSync(".").filter((name) => /^ayat-\d+\.js$/.test(name)),
];
const { catalog, studies, references, passages } = vm.runInNewContext(
  files.map((file) => fs.readFileSync(file, "utf8")).join("\n") +
    "\n;({catalog,studies,references,passages})",
);
assert.equal(catalog.length, 114);
assert.equal(new Set(catalog.map((s) => s.mushaf)).size, 114);
for (const [i, s] of catalog.entries()) {
  assert.equal(s.nuzul, i + 1);
  const m = s.mushaf,
    study = studies[m],
    notes = { ...references[m], ...s.notes };
  for (const field of [
    "whenWhere",
    "themeArabic",
    "theme",
    "asbab",
    "connection",
    "hadith",
  ])
    assert.ok(notes[field]?.trim(), s.name + " " + field);
  assert.ok(["bukhari", "tirmidhi"].includes(notes.ref.book));
  assert.ok(Number.isInteger(notes.ref.number) && notes.ref.number > 0);
  assert.ok(study.lessons.length + (notes.practice || []).length >= 3, s.name);
  assert.ok(study.points.length >= 2);
  assert.ok(notes.nameStudy.origin && notes.nameStudy.reflection.length);
  for (const word of notes.themeArabic.split(/\s+/)) {
    if (word !== "ﷺ") assert.match(word, /[ًٌٍَُِّْ]/, s.name);
  }
  for (const [refs, label] of [
    ...study.points,
    [notes.nameStudy.refs, notes.nameStudy.origin],
  ]) {
    assert.ok(label.trim());
    for (const range of refs.split(",")) {
      const [start, end = start] = range.split("-").map(Number);
      assert.ok(start >= 1 && end <= s.verses && start <= end);
      for (let j = start; j <= end; j++) {
        const [ar, tr] = passages[m][j];
        assert.ok(ar.trim() && tr.trim(), m + ":" + j);
      }
    }
  }
}
console.log("114 surah lengkap secara struktur");
