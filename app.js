const $ = (id) => document.getElementById(id);
const combine = (data) =>
  data.map((s, i) => ({
    ...s,
    notes: { ...references[s.mushaf], ...catalog[i].notes, ...s.notes, ...surahThemes[s.mushaf] },
  }));
let rows = combine(catalog),
  list = [],
  saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem("tartib.saved") || "[]"));
} catch {}
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}\p{P}\sـ]/gu, "")
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632);
function el(tag, value, cls = "") {
  const node = document.createElement(tag);
  node.textContent = value;
  node.className = cls;
  return node;
}
const active = (id) => $(id).ariaPressed === "true";
function render() {
  const query = normalize($("q").value),
    order = $("sort").value;
  list = rows
    .filter(
      (s) =>
        (!$("period").value || s.period === $("period").value) &&
        (!active("special") || s.notes.specific) &&
        (!active("fav") || saved.has(s.mushaf)) &&
        (/^\d+$/.test(query)
          ? [s.nuzul, s.mushaf].includes(+query)
          : [
              s.name,
              s.arabic,
              s.meaning,
              s.notes.theme,
              s.notes.themeArabic,
              s.notes.nameStudy.origin,
              ...s.notes.nameStudy.reflection,
              s.notes.asbab,
              s.notes.hadith,
              s.notes.connection,
              s.notes.extra || "",
              ...(s.study || studies[s.mushaf]).points.map((p) => p[1]),
            ].some((v) => normalize(v).includes(query))),
    )
    .sort((a, b) => a[order] - b[order]);
  $("status").textContent =
    list.length + " dari 114 surah · Nomor dicari pada urutan nuzul dan mushaf";
  $("grid").replaceChildren(
    ...list.map((s, i) => {
      const card = el("button", "", "card");
      const label = el("small", "", "row");
      label.append(
        (saved.has(s.mushaf) ? "★ " : "") +
          (order === "nuzul" ? "Nuzul" : "Mushaf") +
          " #" +
          s[order],
        el("span", s.period, "tag " + (s.period === "Madaniyah" ? "blue" : "")),
      );
      const title = el("div", ""),
        arab = el("em", s.arabic);
      arab.lang = "ar";
      title.append(el("b", s.name), el("br", ""), el("span", s.meaning));
      card.append(
        label,
        title,
        arab,
        el(
          "small",
          (order === "nuzul" ? "Mushaf #" + s.mushaf : "Nuzul #" + s.nuzul) +
            "　·　" +
            s.verses +
            " ayat　·　" +
            "Kajian & riwayat",
        ),
      );
      card.onclick = () => show(i);
      return card;
    }),
  );
  if (!list.length) {
    const reset = el("button", "Tidak ada hasil · Atur ulang pencarian");
    reset.onclick = () => {
      $("q").value = $("period").value = "";
      $("fav").ariaPressed = $("special").ariaPressed = "false";
      render();
    };
    $("grid").append(reset);
  }
}
function show(i, sourceList = list) {
  const s = sourceList[i],
    body = $("content");
  $("meta").textContent = "Nuzul #" + s.nuzul + " · Mushaf #" + s.mushaf;
  const heading = el("h2", s.name + "　" + s.arabic);
  heading.id = "heading";
  const save = el("button", "");
  save.id = "save";
  const update = () =>
    (save.textContent = saved.has(s.mushaf)
      ? "★ Hapus penanda"
      : "☆ Simpan surah");
  update();
  save.onclick = () => {
    const next = new Set(saved);
    next.has(s.mushaf) ? next.delete(s.mushaf) : next.add(s.mushaf);
    try {
      localStorage.setItem("tartib.saved", JSON.stringify([...next]));
    } catch {
      save.textContent = "Penyimpanan gagal";
      return;
    }
    saved = next;
    update();
  };
  body.replaceChildren(
    heading,
    el("p", s.meaning + " · " + s.period + " · " + s.verses + " ayat"),
    save,
  );
  const study = s.study || studies[s.mushaf];
  const notes = s.notes || {};
  const section = (title, value) => {
    if (!value) return;
    body.append(el("h3", title), el("p", value));
  };
  const history = historyStudies[s.mushaf];
  section("Waktu dan tempat turun", history?.whenWhere || notes.whenWhere);
  body.append(el("h3", "Tema surah"));
  if (notes.themeArabic) {
    const arabic = el("p", notes.themeArabic);
    arabic.lang = "ar";
    arabic.dir = "rtl";
    body.append(arabic);
  }
  body.append(el("p", notes.theme), renderHistoryStudy(s));
  const link = (text, url) => {
    const a = el("a", text);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  };
  const url = "https://quran.com/id/" + s.mushaf;
  const verseBox = (refs, label, expanded = false) => {
    const box = el("details", "", "point");
    const summary = el("summary", "");
    summary.append(
      el("b", label),
      el(
        "small",
        "QS. " +
          s.name +
          " (" +
          s.mushaf +
          ") ayat " +
          refs.replaceAll("-", "–").replaceAll(",", ", "),
      ),
    );
    box.append(summary);
    box.open = expanded;
    for (const range of refs.split(",")) {
      const [start, end = start] = range.split("-").map(Number);
      for (let i = start; i <= end; i++) {
        const pair = passages[s.mushaf]?.[i];
        const verse = el("div", "", "verse");
        verse.append(
          link("QS. " + s.name + " " + s.mushaf + ":" + i, url + "/" + i),
        );
        if (pair) {
          const ar = el("p", pair[0]);
          ar.dir = "rtl";
          ar.lang = "ar";
          verse.append(ar, el("p", pair[1]));
        } else
          verse.append(
            el("p", "Ayat belum termuat. Buka tautan ayat di atas."),
          );
        box.append(verse);
      }
    }
    return box;
  };
  const reading = notes.nameStudy;
  const card = el("div", "", "name-study");
  card.append(
    el("h3", "Kaitan nama, tema, dan kandungan"),
    el("p", reading.origin),
  );
  card.append(el("small", "Tadabur"));
  for (const [i, paragraph] of reading.reflection.entries()) {
    if (s.mushaf === 2 && (i === 0 || i === 2)) {
      const ar = el("p", i === 0 ? "لَا رَيۡبَۛ فِيهِۛ" : "سَمِعۡنَا وَأَطَعۡنَاۖ", "excerpt");
      ar.lang = "ar";
      ar.dir = "rtl";
      card.append(
        ar,
        el(
          "small",
          i === 0
            ? "Petikan ayat 2 · Tidak ada keraguan padanya"
            : "Petikan ayat 285 · Kami dengar dan kami taat",
        ),
      );
    }
    card.append(el("p", paragraph));
  }
  if (s.mushaf === 2) {
    const ar = el("p", "لَا يُكَلِّفُ ٱللَّهُ نَفۡسًا إِلَّا وُسۡعَهَاۚ", "excerpt");
    ar.lang = "ar";
    ar.dir = "rtl";
    card.append(
      ar,
      el(
        "small",
        "Petikan ayat 286 · Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.",
      ),
    );
  }
  card.append(verseBox(reading.refs, "Baca ayat terkait dan terjemahannya"));
  body.append(card, el("h3", "Kandungan pokok pembahasan"));
  for (const [idx, [refs, label]] of study.points.entries()) {
    body.append(verseBox(refs, idx + 1 + ". " + label, idx === 0));
  }
  body.append(
    el(
      "small",
      "Terjemahan Kementerian Agama RI melalui QuranEnc dan quran-json. Buka tiap poin untuk membaca ayatnya.",
    ),
  );
  body.append(el("h3", "Pembelajaran & ibrah"));
  const listLessons = el("ul", "");
  for (const lesson of [...study.lessons, ...(notes.practice || [])])
    listLessons.append(el("li", lesson));
  body.append(listLessons);
  body.append(el("h3", "Asbabun nuzul & konteks"));
  body.append(
    el(
      "small",
      notes.specific
        ? "Latar khusus · Perhatikan cakupan ayat dalam uraian."
        : "Konteks ayat · Belum ditetapkan di sini peristiwa khusus yang memicu turunnya wahyu.",
      "kind",
    ),
  );
  body.append(el("p", history?.contextSummary || notes.asbab));
  body.append(el("h3", "Munasabah antarsurah"));
  const prev = catalog[s.nuzul - 2];
  if (prev)
    body.append(
      el(
        "small",
        "Kaitan tematik dalam urutan nuzul · " + prev.name + " → " + s.name,
        "sequence",
      ),
    );
  if (notes.bridge) body.append(el("p", notes.bridge));
  body.append(el("p", history?.connection || notes.connection));
  body.append(el("h3", "Riwayat dan rujukan"));
  const ref = references[s.mushaf].ref;
  const name =
    ref.book === "bukhari" ? "Sahih al-Bukhari" : "Jami’ at-Tirmidzi";
  const cite = el("div", "", "citation");
  cite.append(
    link(
      name + " no. " + ref.number + " ↗",
      "https://sunnah.com/" + ref.book + ":" + ref.number,
    ),
    el("p", notes.extra || notes.hadith),
  );
  body.append(cite);
  if (notes.extra) {
    const more = el("details", "", "point");
    more.append(
      el("summary", "Keterangan tambahan dari naskah awal"),
      el("p", notes.hadith, "legacy"),
    );
    body.append(more);
  }
  body.append(
    el(
      "small",
      "Ringkasan redaksi. Riwayat dapat menjelaskan turunnya ayat, tafsir, cara membaca, atau penerapan temanya. Periksa teks dan penilaian riwayat melalui tautan di atas.",
    ),
  );
  body.append(
    el("h3", "Referensi ayat & catatan pribadi"),
    link("Baca surah lengkap di Quran.com ↗", url),
  );
  const area = el("textarea", ""),
    status = el("small", "Hanya tersimpan di peramban ini.");
  area.rows = 3;
  area.placeholder = "Tuliskan catatan tadabur…";
  area.setAttribute("aria-label", "Catatan pribadi " + s.name);
  status.role = "status";
  const key = "tartib.note.mushaf." + s.mushaf;
  try {
    area.value = localStorage.getItem(key) ?? "";
  } catch {
    status.textContent = "Penyimpanan tidak tersedia.";
  }
  const persist = () => {
    try {
      if (area.value) localStorage.setItem(key, area.value);
      else localStorage.removeItem(key);
      status.textContent = area.value
        ? "Tersimpan di peramban ini."
        : "Catatan dihapus.";
    } catch {
      status.textContent = "Gagal menyimpan. Salin catatan sebelum menutup.";
    }
  };
  const saveNote = el("button", "Simpan catatan");
  area.oninput = saveNote.onclick = persist;
  body.append(area, saveNote, status);
  const nav = el("nav", "");
  for (const d of [-1, 1]) {
    const btn = el("button", d < 0 ? "← Sebelumnya" : "Berikutnya →");
    btn.disabled = !sourceList[i + d];
    btn.onclick = () => show(i + d, sourceList);
    nav.append(btn);
  }
  body.append(nav);
  $("modal").showModal();
  $("modal").scrollTop = 0;
  $("close").focus();
}
$("history").onclick = () => showHistory();
$("close").onclick = () => $("modal").close();
$("modal").onclose = () => {
  const i = [...$("grid").children].indexOf(document.activeElement);
  render();
  if (i >= 0) $("grid").children[Math.min(i, list.length - 1)]?.focus();
};
$("about").onclick = () => {
  $("meta").textContent = "Tartib Nuzul";
  $("content").replaceChildren($("refs").content.cloneNode(true));
  $("modal").showModal();
  $("modal").scrollTop = 0;
};
for (const id of ["q", "period", "sort"]) $(id).oninput = render;
for (const id of ["special", "fav"])
  $(id).onclick = () => {
    $(id).ariaPressed = String(!active(id));
    render();
  };
render();
if (config.url && config.key)
  fetch(config.url + "/rest/v1/tartib_surah?select=*&order=nuzul.asc", {
    headers: { apikey: config.key },
    signal: AbortSignal.timeout(8000),
  })
    .then((r) => r.json())
    .then((data) => {
      if (
        data.length !== 114 ||
        !data.every(
          (s, i) =>
            s.nuzul === i + 1 &&
            s.mushaf === catalog[i].mushaf &&
            ["name", "arabic", "meaning", "period"].every(
              (k) => typeof s[k] === "string",
            ),
        )
      )
        throw Error();
      rows = combine(data);
      if (!$("modal").open) render();
      $("source").textContent = "Katalog Supabase";
    })
    .catch(() => {
      $("source").textContent = "Supabase tidak tersedia · Katalog lokal";
    });
