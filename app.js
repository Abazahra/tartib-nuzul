const $ = (id) => document.getElementById(id);
let rows = catalog,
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
        (!active("special") || s.notes) &&
        (!active("fav") || saved.has(s.mushaf)) &&
        (/^\d+$/.test(query)
          ? [s.nuzul, s.mushaf].includes(+query)
          : [s.name, s.arabic, s.meaning, s.notes?.theme || ""].some((v) =>
              normalize(v).includes(query),
            )),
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
            (s.notes ? "Kajian" : "Data dasar"),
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
function show(i) {
  const s = list[i],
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
  if (s.notes) {
    body.append(
      el(
        "p",
        "Uraian dari berkas asli. Rujukan belum diverifikasi satu per satu.",
      ),
    );
    for (const [key, title] of Object.entries({
      whenWhere: "Waktu dan tempat",
      themeArabic: "Tema",
      theme: "",
      asbab: "Asbabun nuzul",
      connection: "Kaitan antarsurah",
      hadith: "Riwayat dan rujukan",
    })) {
      if (title) body.append(el("h3", title));
      const p = el("p", s.notes[key]);
      if (key === "themeArabic") {
        p.lang = "ar";
        p.dir = "rtl";
      }
      body.append(p);
    }
  } else
    body.append(
      el("p", "Berkas sumber belum memuat kajian khusus untuk surah ini."),
    );
  const nav = el("nav", "");
  for (const d of [-1, 1]) {
    const btn = el("button", d < 0 ? "← Sebelumnya" : "Berikutnya →");
    btn.disabled = !list[i + d];
    btn.onclick = () => show(i + d);
    nav.append(btn);
  }
  body.append(nav);
  $("modal").showModal();
  $("modal").scrollTop = 0;
  $("close").focus();
}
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
      rows = data;
      if (!$("modal").open) render();
      $("source").textContent = "Katalog Supabase";
    })
    .catch(() => {
      $("source").textContent = "Supabase tidak tersedia · Katalog lokal";
    });
