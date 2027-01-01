// UI kajian sejarah dan benang merah. Menggunakan katalog/penyimpanan V9 tanpa mutasi.
function historyLink(label, href) {
  const a = el("a", label);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function historyAyatLink(mushaf, refs) {
  const surah = catalog.find((s) => s.mushaf === mushaf);
  const row = el("div", "", "history-ayat");
  row.append(el("b", "QS. " + surah.name + " (" + mushaf + "): " + refs.replaceAll("-", "–")));
  for (const range of refs.split(",")) {
    row.append(historyLink("Ayat " + range.replaceAll("-", "–"), "https://quran.com/id/" + mushaf + "/" + range));
  }
  const btn = el("button", "Buka kajian surah");
  btn.onclick = () => openSurahFromHistory(mushaf);
  row.append(btn);
  return row;
}

function historySourceList(keys) {
  const details = el("details", "", "history-sources");
  details.append(el("summary", "Rujukan · Bahasa Indonesia (" + keys.length + ")"));
  details.append(el("p", "Ringkasan makna dalam bahasa Indonesia, bukan terjemahan lengkap. Tautan menuju sumber asli atau edisi Indonesia yang tersedia.", "history-source-note"));
  const list = el("ul", "");
  for (const key of keys) {
    const [title, url] = historySources[key];
    const li = el("li", "");
    li.append(historyLink(title, url), el("p", historySourceId[key], "history-source-id"));
    list.append(li);
  }
  details.append(list);
  return details;
}

function openSurahFromHistory(mushaf) {
  const ordered = [...rows].sort((a, b) => a.nuzul - b.nuzul);
  const index = ordered.findIndex((s) => s.mushaf === mushaf);
  if (index >= 0) show(index, ordered);
}

function showHistory(mode = "flow") {
  const body = $("content");
  $("meta").textContent = "Tartib Nuzul · Jejak Wahyu";
  const heading = el("h2", "Jejak Wahyu");
  heading.id = "heading";
  const tabs = el("div", "", "history-tabs");
  for (const [key, label] of [["flow", "Alur tarbiyah, ibadah & perjuangan"], ["time", "Perjalanan Makkah–Madinah"]]) {
    const btn = el("button", label);
    btn.ariaPressed = String(mode === key);
    btn.onclick = () => showHistory(key);
    tabs.append(btn);
  }
  body.replaceChildren(
    heading,
    el("p", "Pelajari keterkaitan wahyu, pembinaan manusia beriman, dan perjalanan risalah hingga fath dan falah."),
    el("p", Object.keys(historyStudies).length + " dari 114 surah memiliki draf kajian sejarah mendalam. Rangkuman fase dan jembatan tema di bawah merupakan panduan belajar yang masih memerlukan telaah ahli.", "history-notice"),
    tabs,
  );
  if (mode === "flow") {
    body.append(
      el("h3", "Satu rangkaian, tiga dimensi"),
      el("p", "Tarbiyah membentuk iman, ilmu, dan akhlak. Ibadah meneguhkan penghambaan kepada Allah. Perjuangan menerjemahkan keduanya menjadi sikap dan tanggung jawab dalam kehidupan. Fath dan falah dibaca dalam rangkaian ini, bukan sebagai tujuan kekuasaan semata."),
      el("small", "Rangkaian awal mengikuti urutan katalog; tidak menetapkan tanggal dan urutan pasti setiap ayat."),
    );
    const list = el("ol", "", "history-flow");
    for (const step of historyFlow) {
      const surah = catalog.find((s) => s.mushaf === step.mushaf);
      const item = el("li", "", "history-block");
      item.append(
        el("small", "Nuzul #" + surah.nuzul),
        el("h3", step.title),
        el("p", step.synthesis),
        historyAyatLink(step.mushaf, step.refs),
        el("p", "Jembatan tema → " + step.bridge, "history-bridge"),
      );
      list.append(item);
    }
    body.append(list);
  } else {
    body.append(
      el("h3", "Peta perjalanan risalah"),
      el("p", "Peristiwa dipetakan menurut periode sejarah secara umum. Urutan dalam satu periode tidak selalu diketahui. Ayat yang menceritakan kembali suatu peristiwa tidak dianggap turun pada tanggal peristiwa itu. Perhatikan jenis hubungan yang dicantumkan."),
    );
    const list = el("ol", "", "history-flow");
    for (const phase of historyPhases) {
      const item = el("li", "", "history-block");
      item.append(el("small", phase.period), el("h3", phase.title), el("p", phase.summary));
      for (const event of phase.events) {
        const detail = el("details", "", "history-event");
        detail.append(
          el("summary", event.title),
          el("small", event.kind, "history-kind"),
          el("p", event.account),
          el("p", event.lesson, "history-bridge"),
          ...event.refs.map(([m, refs]) => historyAyatLink(m, refs)),
        );
        if (event.sources.length) detail.append(historySourceList(event.sources));
        item.append(detail);
      }
      item.append(el("p", "Benang merah menuju tahap berikutnya: " + phase.bridge, "history-bridge"));
      list.append(item);
    }
    body.append(list);
  }
  $("modal").showModal();
  $("modal").scrollTop = 0;
  if (document.activeElement !== $("close")) $("close").focus();
}

function renderHistoryStudy(s) {
  const study = historyStudies[s.mushaf];
  const step = historyFlow.find((v) => v.mushaf === s.mushaf);
  const back = el("button", "Jejak Wahyu · Alur tema");
  back.onclick = () => showHistory("flow");
  const section = el("div", "", "history-panel");
  if (!study) {
    if (step) {
      section.append(el("h3", "Jembatan tarbiyah, ibadah & perjuangan"), el("p", step.synthesis), el("p", step.bridge, "history-bridge"), el("small", "Kaitan tematik sementara; kajian sejarah mendalam surah ini belum tersedia."), back);
    } else {
      section.append(back);
    }
    return section;
  }

  section.append(
    el("h3", "Kajian sejarah & benang merah"),
    el("small", study.status, "history-kind"),
    el("p", study.synthesis, "history-bridge"),
    el("h4", "Situasi Rasulullah dan masyarakat"),
    el("p", study.socialContext),
    el("h4", "Tahapan kandungan dan konteks wahyu"),
  );
  for (const [i, unit] of study.units.entries()) {
    const detail = el("details", "", "history-event");
    detail.open = i === 0;
    detail.append(el("summary", "Ayat " + unit.refs.replaceAll("-", "–") + " · " + unit.title), el("small", unit.kind, "history-kind"));
    const ayat = historyLink("Baca teks lengkap QS. " + s.name + ":" + unit.refs, "https://quran.com/id/" + s.mushaf + "/" + unit.refs);
    detail.append(ayat);
    for (const [label, value] of [
      ["Situasi & riwayat", unit.account],
      ["Penjelasan tafsir", unit.tafsir],
      ["Bahasa & balaghah", unit.language],
      ["Tarbiyah, ibadah & perjuangan", unit.integration],
      ["Batas kesimpulan", unit.caution],
    ]) detail.append(el("h4", label), el("p", value));
    detail.append(historySourceList(unit.sources));
    section.append(detail);
  }
  section.append(el("h4", "Tema menuju " + study.next.title), el("p", study.next.explanation));
  const next = el("button", "Lanjut ke " + study.next.title);
  next.onclick = () => openSurahFromHistory(study.next.mushaf);
  const actions = el("div", "", "history-tabs");
  actions.append(next, back);
  section.append(actions, historySourceList(study.sources));
  return section;
}
