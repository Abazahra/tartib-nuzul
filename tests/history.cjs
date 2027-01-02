const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { catalog, historySources, historySourceId, historyPhases, historyFlow, historyStudies } = vm.runInNewContext(
  ["data.js", "history.js"].map((file) => fs.readFileSync(file, "utf8")).join("\n") +
    "\n;({catalog,historySources,historySourceId,historyPhases,historyFlow,historyStudies})",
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
assert.equal(Object.keys(historySources).length, 326);
assert.deepEqual(Object.keys(historySourceId).sort(), Object.keys(historySources).sort());
assert.ok(Object.values(historySourceId).every(v=>typeof v==="string" && v.length>40));
assert.match(historySourceId.shamsDua,/ketakwaan serta penyucian jiwa/);
assert.match(historySourceId.shamsMuadh,/tidak memberatkan jamaah/);
assert.match(historyStudies[91].units[2].account,/Muslim 2722/);
assert.match(historyStudies[91].units[4].caution,/bukan sebab turun Asy-Syams/);
assert.match(historySourceId.burujJusticeId,/bahasa Indonesia/);
assert.match(historySourceId.burujCoercion,/dipaksa/);
assert.match(historySourceId.burujPrayer,/hasan/);
assert.deepEqual(historyStudies[85].units.map(u=>u.refs).join(";"),"1-3;4-9;10;11;12-16;17-22");
assert.match(historyStudies[85].units[1].account,/Bukhari 3612/);
assert.match(historyStudies[85].units[1].caution,/QS 16:106/);
assert.match(historyStudies[85].units[2].account,/Bukhari 6952/);
assert.match(historyStudies[85].units[3].account,/Bukhari 3780/);
assert.match(historyStudies[85].units[5].caution,/bukan sebab turun/);
assert.ok(historyPhases[1].events.some(e=>e.sources.includes("burujKhabbab")));
assert.ok(historyPhases[3].events.some(e=>e.title==="Persaudaraan Muhajirin dan Ansar"&&e.sources.includes("burujBrotherhood")));
assert.ok(historyPhases[3].events.some(e=>e.sources.includes("burujPrayer")&&e.kind.includes("hasan")));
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
assert.equal(milestoneCount, 51);
assert.equal(historyFlow.length, 34);
assert.deepEqual(Object.keys(historyStudies).map(Number).sort((a,b)=>a-b), [1,53,68,73,74,75,77,80,81,85,87,89,91,92,93,94,95,96,97,100,101,102,103,104,105,106,107,108,109,111,112,113,114]);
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
assert.equal(Object.entries(historyStudies).reduce((n,[m,s])=>n+s.units.reduce((total,u)=>total+verseNumbers(m,u.refs).length,0),0),603);
assert.ok(historyFlow.every((step,i)=>i >= 33 || Object.hasOwn(historyStudies,step.mushaf)));
assert.ok(!Object.hasOwn(historyStudies,50), "Qaf belum dikaji mendalam");
assert.deepEqual(historyStudies[95].units.map(u=>u.refs).join(";"),"1-3;4;5;6;7-8");
assert.match(historyStudies[95].whenWhere,/Makkiyah menurut mayoritas/);
assert.match(historyStudies[95].units[1].account,/Muslim 2564c/);
assert.match(historyStudies[95].units[2].tafsir,/Ibn Jarir memilih pendapat usia renta/);
assert.match(historyStudies[95].units[2].caution,/bukan tanda rendahnya iman/);
assert.match(historyStudies[95].units[3].account,/Bukhari 767/);
assert.match(historyStudies[95].units[3].account,/Bukhari 2996/);
assert.match(historyStudies[95].units[4].account,/Bukhari 4304/);
assert.match(historyStudies[95].units[4].caution,/bukan petunjuk hukuman/);
assert.ok(historyPhases[3].events.some(e=>e.sources.includes("tinPrayer")&&e.kind.includes("bukan sebab turun")));
assert.ok(historyPhases[5].events.some(e=>e.sources.includes("tinFath")&&e.kind.includes("bukan sebab turun")));
assert.equal(historyFlow.at(-1).mushaf, 50);
assert.deepEqual(historyStudies[106].units.map(u=>u.refs).join(";"),"1;2;3;4");
assert.match(historySourceId.quraisyHealth,/hasan gharib/);
assert.ok(["quraisyMarket","quraisyTrade","quraisyFraud"].every(id=>historyStudies[106].units[1].sources.includes(id)));
assert.ok(historyStudies[106].units[2].sources.includes("quraisyFath"));
assert.ok(historyStudies[106].units[3].sources.includes("quraisyMadinah"));
assert.ok(historyPhases[3].events.some(e=>e.sources.includes("quraisyMadinah")&&e.kind.includes("bukan sebab turun")));
assert.ok(historyPhases[5].events.some(e=>e.sources.includes("quraisyFath")&&e.kind.includes("bukan sebab turun")));
assert.deepEqual(historyStudies[101].units.map(u=>u.refs).join(";"),"1-3;4-5;6-7;8-11");
assert.match(historyStudies[101].whenWhere,/hitungan Kufah/);
assert.match(historyStudies[101].units[0].caution,/Riwayat Shafa terkait ayat lain/);
assert.match(historyStudies[101].units[2].account,/Muslim 1017a/);
assert.match(historyStudies[101].units[2].account,/Bukhari 6463/);
assert.match(historySourceId.qariahCharacter,/hasan sahih/);
assert.match(historyStudies[101].units[3].account,/Muslim 2581/);
assert.match(historyStudies[101].units[3].account,/Muslim 1218a/);
assert.match(historyStudies[101].units[3].caution,/Tidak menghakimi individu/);
assert.ok(historyPhases[3].events.some(e=>e.sources.includes("qariahCharity")&&e.kind.includes("bukan sebab turun")));
assert.ok(historyPhases[5].events.some(e=>e.sources.includes("qariahHajj")&&e.kind.includes("bukan sebab turun")));
assert.match(historyStudies[53].contextSummary, /Muslim 177a/);
assert.match(historyStudies[53].units[6].caution, /bukan bukti bahwa setiap pendengar menjadi muslim/);
assert.match(historyStudies[53].units[6].account, /1072/);
assert.match(historyStudies[80].contextSummary, /hasan gharib/);
assert.match(historyStudies[80].units[1].account, /3925/);
assert.match(historyStudies[80].units[1].account, /617/);
assert.match(historyStudies[97].whenWhere, /Makkiyah–Madaniyah diperselisihkan/);
assert.match(historyStudies[97].units[0].caution, /waktu turunnya surah Al-Qadr/);
assert.match(historyStudies[97].units[2].account, /2026/);
assert.match(historyStudies[113].whenWhere, /Makkiyah–Madaniyah diperselisihkan/);
assert.match(historyStudies[113].contextSummary, /Muslim 814a/);
assert.match(historyStudies[113].units[1].caution, /tidak membenarkan tuduhan/);
assert.match(historyStudies[114].whenWhere, /Ikhtilaf Makkiyah–Madaniyah/);
assert.match(historyStudies[114].units[1].caution, /tidak otomatis/);
assert.match(historyStudies[112].whenWhere, /Makkiyah–Madaniyah diperselisihkan/);
assert.match(historyStudies[112].contextSummary, /mursal/);
assert.match(historyStudies[112].contextSummary, /keduanya daif/);
assert.match(historyStudies[112].units[1].account, /Masjid Quba/);
assert.match(historyStudies[112].units[2].caution, /tidak dijadikan alasan meninggalkan/);
assert.match(historyStudies[107].whenWhere, /Makkiyah–Madaniyah diperselisihkan/);
assert.match(historyStudies[107].contextSummary, /bukan sebab turun Al-Ma‘un/);
assert.match(historyStudies[107].units[1].language, /kelalaian terhadap salat/);
assert.match(historyStudies[109].contextSummary, /Muslim 726/);
assert.match(historyStudies[109].units[2].caution, /tidak memerintahkan pemaksaan agama/);
assert.match(historyStudies[105].whenWhere, /diceritakan kembali/);
assert.match(historyStudies[105].contextSummary, /bukan sebab turun Al-Fil/);
assert.match(historyStudies[105].units[2].account, /Muslim 1355a/);
for (const mushaf of [100, 108, 102]) assert.match(historyStudies[mushaf].whenWhere, /Madaniyah/);
assert.match(historyStudies[100].contextSummary, /tidak ditetapkan satu ekspedisi/);
assert.match(historyStudies[108].contextSummary, /Muslim 400a/);
assert.match(historyStudies[108].units[1].caution, /bukan sebab turun/);
assert.match(historyStudies[102].contextSummary, /pengajaran surah, bukan bukti sebab turun/);
assert.match(historyStudies[102].units[3].account, /Muslim 2038a/);
assert.match(historyStudies[93].contextSummary, /4950/);
assert.match(historyStudies[93].contextSummary, /4951/);
assert.match(historyStudies[93].units[0].caution, /tidak memastikan panjang jeda wahyu/);
assert.match(historyStudies[94].units[2].caution, /Tidak menjanjikan tenggat/);
assert.match(historyStudies[103].units[2].language, /timbal balik/);
assert.match(historyStudies[103].contextSummary, /bukan penetapan waktu/);
assert.ok(historyStudies[87].whenWhere.includes("3925"));
assert.ok(historyStudies[87].contextSummary.includes("bukan sebab turun"));
assert.ok(historyStudies[92].contextSummary.includes("3754"));
assert.ok(historyStudies[92].contextSummary.includes("4945"));
assert.ok(historyStudies[89].units[0].caution.includes("bukan bukti tanggal turunnya"));
assert.ok(historyStudies[89].units[2].caution.includes("bukan bukti penerimaan"));
for (const id of ["alaMedina","alaPrayer","lailIkhtiar","bilal","adhanMadinah","salmanBalance","talhaGarden","kurbanSolidarity","foodBlessing","salamMadina","asmaMother","filFath","filHudaybiyyah","ikhlasQuba","threeSurahsSleep","muawwidhIllness","najmSujud","abasaAdhan","qadrContinuity","shamsMuadh","shamsHijr"]) {
  const milestone = historyPhases.flatMap(p=>p.events).find(e=>e.sources.includes(id));
  assert.ok(milestone, "Tonggak baru belum terhubung: "+id);
  assert.ok(!milestone.kind.startsWith("Asbabun nuzul"));
}
assert.equal(historyStudies[75].units.map(u=>u.refs).join(";"),"1-6;7-15;16-19;20-25;26-30;31-35;36-40");
assert.ok(["qiyRevelation5","qiyRevelation4929","qiyRevelation448","qiyReview"].every(id=>historyStudies[75].units[2].sources.includes(id)));
assert.ok(historyStudies[75].units[1].sources.includes("qiyKaab"));
assert.ok(historyStudies[75].units[4].sources.includes("qiyLegacyId"));
assert.ok(historyPhases[1].events.some(e=>e.kind.startsWith("Asbabun nuzul") && e.sources.includes("qiyRevelation5") && JSON.stringify(e.refs)==='[[75,"16-19"]]'));
assert.ok(historyPhases[5].events.some(e=>e.sources.includes("qiyKaab")&&e.kind.includes("bukan sebab turun")));
assert.ok(historyPhases[3].events.some(e=>e.sources.includes("qiyGenerosity")&&e.kind.includes("bukan sebab turun")));
assert.ok(historyPhases[5].events.some(e=>e.title==="I‘tikaf Ramadan terpelihara hingga akhir hayat"&&e.sources.includes("qiyReview")));
assert.equal(historyStudies[104].units.map(u=>u.refs).join(";"),"1;2-3;4-9");
assert.match(historyStudies[104].whenWhere,/tidak ditetapkan satu orang/i);
assert.match(historyStudies[104].units[0].caution,/Tidak menganggap setiap kritik/);
assert.ok(["humGhibah","humGhibahId","humSafiya","humComplaint","humHuj11","humHuj12"].every(id=>historyStudies[104].units[0].sources.includes(id)));
assert.ok(["humWealth","humWealthId","murWell","murWellMore"].every(id=>historyStudies[104].units[1].sources.includes(id)));
assert.equal(historyStudies[77].units.map(u=>u.refs).join(";"),"1-7;8-15;16-19;20-24;25-28;29-40;41-45;46-50");
assert.match(historyStudies[77].whenWhere,/ayat 48 sebagai Madaniyah/);
assert.match(historyStudies[77].units[0].caution,/bukan tanggal, jumlah ayat/);
assert.match(historyStudies[77].units[5].tafsir,/tahap hari keputusan/);
assert.match(historyStudies[77].units[7].caution,/Ikhtilaf ayat 48/);
assert.ok(["murMina","murMina2"].every(id=>historyStudies[77].units[0].sources.includes(id)));
assert.ok(["murWell","murWellMore","murPlantId"].every(id=>historyStudies[77].units[4].sources.includes(id)));
assert.ok(["murMaghrib","murFinal"].every(id=>historyStudies[77].units[7].sources.includes(id)));
assert.ok(historyPhases[1].events.some(e=>e.sources.includes("humInfo")&&e.kind.includes("bukan tanggal")));
assert.ok(historyPhases[1].events.some(e=>e.sources.includes("murMina")&&e.kind.includes("bukan penetapan tahun")));
assert.ok(historyPhases[3].events.some(e=>e.sources.includes("humSafiya")&&e.kind.includes("bukan sebab turun")));
assert.ok(historyPhases[3].events.some(e=>e.sources.includes("murWellMore")&&e.kind.includes("bukan sebab turun")));
assert.ok(historyPhases[5].events.some(e=>e.sources.includes("murFinal")&&e.kind.includes("bukan sebab turun")));
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
for (const script of ["install.js?v=10.8.1", "history.js?v=10.15", "history-ui.js?v=10.9", "app.js?v=10"]) {
  assert.ok(html.includes(script) && sw.includes(script), "Versi cache berbeda: " + script);
}
assert.ok(html.indexOf("history.js?v=10.15") < html.indexOf("history-ui.js?v=10.9"));
assert.ok(html.indexOf("history-ui.js?v=10.9") < html.indexOf("app.js?v=10"));
assert.ok(html.includes("Versi 10.15") && sw.includes('prefix + "10.15"'));
assert.ok(historyPhases[1].events.some(e=>e.kind.startsWith("Asbabun nuzul") && e.sources.includes("abasaNuzul")));
console.log("Lulus:", historyPhases.length, "fase,", milestoneCount, "tonggak,", historyFlow.length, "jembatan tema,", Object.keys(historyStudies).length, "surah mendalam. Seluruh rujukan ayat valid secara struktur.");
