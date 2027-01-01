// Lightweight deterministic DOM contract test; not a real browser or layout test.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
class Element {
  constructor(tag, doc) {
    this.doc = doc; this.tagName = tag; this.children = []; this._text = "";
    this.value = ""; this.ariaPressed = "false"; this.open = false; this.disabled = false;
    this.className = ""; this.attributes = {};
  }
  set textContent(v) { this._text = String(v); this.children = []; }
  get textContent() { return this._text + this.children.map(x=>typeof x === "string" ? x : x.textContent).join(""); }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this._text = ""; this.children = [...items]; }
  setAttribute(k,v) { this.attributes[k] = v; }
  showModal() { this.open = true; }
  close() { this.open = false; this.onclose?.(); }
  focus() { this.doc.activeElement = this; }
  click() { if (!this.disabled) this.onclick?.(); }
}
function find(root, predicate) {
  for (const c of root.children) {
    if (typeof c === "string") continue;
    if (predicate(c)) return c;
    const sub = find(c, predicate);
    if (sub) return sub;
  }
}
const doc = {createElement(tag){return new Element(tag,this);},getElementById(id){return nodes[id];},activeElement:null};
const nodes = Object.fromEntries(["q","sort","period","special","fav","status","grid","content","meta","modal","close","about","history","source"].map(id=>[id,doc.createElement("div")]));
nodes.sort.value = "nuzul"; nodes.modal.open = false;
const storage = new Map();
const context = {document:doc, localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},console,config:{url:"",key:""}};
const code = ["data.js", "study.js", ...fs.readdirSync(".").filter(n=>/^ayat-\d+\.js$/.test(n)), "riwayat.js", "themes.js", "history.js", "history-ui.js", "app.js"].map(p=>fs.readFileSync(p,"utf8")).join("\n");
vm.runInNewContext(code, context);
function clickByText(root,text){const btn=find(root,e=>e.tagName==="button"&&e.textContent===text);assert.ok(btn, "Tombol tidak ditemukan: "+text);btn.click();}
const body=nodes.content;
assert.equal(nodes.grid.children.length,114);
nodes.period.value="Madaniyah"; nodes.period.oninput();
assert.equal(nodes.grid.children.length,28);
nodes.history.click();
assert.ok(nodes.modal.open);
assert.match(body.textContent,/27 dari 114/);
assert.match(body.textContent,/Al-Muzzammil/);
clickByText(body,"Buka kajian surah");
assert.match(nodes.meta.textContent,/Mushaf #96/);
assert.match(body.textContent,/Tahapan kandungan/);
assert.match(body.textContent,/keraguan perawi/);
assert.ok(!body.textContent.includes("dukungan tidak tersedia"));
assert.match(body.textContent,/Ayat 15–19/);
assert.match(body.textContent,/Shahih Muslim 2797/);
clickByText(body,"☆ Simpan surah");
assert.deepEqual(JSON.parse(storage.get("tartib.saved")),[96]);
const area=find(body,e=>e.tagName==="textarea"); area.value="Uji catatan";area.oninput();
assert.equal(storage.get("tartib.note.mushaf.96"),"Uji catatan");
clickByText(body,"Lanjut ke Al-Qalam");
assert.match(nodes.meta.textContent,/Mushaf #68/);
assert.match(body.textContent,/Tarbiyah harta dan tanggung jawab terhadap kaum miskin/);
clickByText(body,"Lanjut ke Al-Muzzammil");
assert.match(nodes.meta.textContent,/Mushaf #73/);
assert.match(body.textContent,/Keringanan, salat, zakat dan ikhtiar kehidupan/);
clickByText(body,"Lanjut ke Al-Muddatsir");
assert.match(nodes.meta.textContent,/Mushaf #74/);
assert.match(body.textContent,/Kesatuan salat, kepedulian sosial dan iman kepada akhirat/);
clickByText(body,"Lanjut ke Al-Fatihah");
assert.match(nodes.meta.textContent,/Mushaf #1/);
assert.match(body.textContent,/Penghambaan dan isti‘anah sebagai poros kehidupan/);
assert.match(body.textContent,/Shahih Muslim 395a/);
clickByText(body,"Lanjut ke Al-Masad");
assert.match(nodes.meta.textContent,/Mushaf #111/);
assert.match(body.textContent,/Shahih al-Bukhari 4971/);
clickByText(body,"Lanjut ke At-Takwir");
assert.match(nodes.meta.textContent,/Mushaf #81/);
assert.match(body.textContent,/Keadilan bagi korban yang suaranya diabaikan/);
assert.match(body.textContent,/Shahih Muslim 177a/);
clickByText(body,"Lanjut ke Al-A‘la");
assert.match(nodes.meta.textContent,/Mushaf #87/);
assert.match(body.textContent,/Falah melalui tazkiyah, zikir, dan salat/);
assert.match(body.textContent,/Shahih al-Bukhari 3925/);
clickByText(body,"Lanjut ke Al-Lail");
assert.match(nodes.meta.textContent,/Mushaf #92/);
assert.match(body.textContent,/Shahih al-Bukhari 3754/);
clickByText(body,"Lanjut ke Al-Fajr");
assert.match(nodes.meta.textContent,/Mushaf #89/);
assert.match(body.textContent,/Nafsul muthmainnah sebagai horizon falah/);
clickByText(body,"Lanjut ke Adh-Dhuha");
assert.match(nodes.meta.textContent,/Mushaf #93/);
assert.match(body.textContent,/Shahih al-Bukhari 4950/);
assert.match(body.textContent,/Shahih al-Bukhari 4951/);
clickByText(body,"Lanjut ke Asy-Syarh");
assert.match(nodes.meta.textContent,/Mushaf #94/);
assert.match(body.textContent,/Kesinambungan amal dengan orientasi hanya kepada Rabb/);
clickByText(body,"Lanjut ke Al-‘Ashr");
assert.match(nodes.meta.textContent,/Mushaf #103/);
assert.match(body.textContent,/Empat unsur keselamatan/);
clickByText(body,"Lanjut ke Al-‘Adiyat");
assert.match(nodes.meta.textContent,/Mushaf #100/);
assert.match(body.textContent,/Kanud: ingkar nikmat dan keterikatan pada harta/);
assert.match(body.textContent,/Shahih al-Bukhari 1461/);
clickByText(body,"Lanjut ke Al-Kautsar");
assert.match(nodes.meta.textContent,/Mushaf #108/);
assert.match(body.textContent,/Shahih Muslim 400a/);
assert.match(body.textContent,/Shahih al-Bukhari 5569/);
clickByText(body,"Lanjut ke At-Takatsur");
assert.match(nodes.meta.textContent,/Mushaf #102/);
assert.match(body.textContent,/Shahih Muslim 2958a/);
assert.match(body.textContent,/Shahih Muslim 2038a/);
clickByText(body,"Lanjut ke Al-Ma‘un");
assert.match(nodes.meta.textContent,/Mushaf #107/);
assert.match(body.textContent,/Salat yang tidak dilalaikan/);
assert.match(body.textContent,/Jami‘ at-Tirmidzi 2485/);
clickByText(body,"Lanjut ke Al-Kafirun");
assert.match(nodes.meta.textContent,/Mushaf #109/);
assert.match(body.textContent,/Shahih Muslim 726/);
assert.match(body.textContent,/Shahih al-Bukhari 3183/);
clickByText(body,"Lanjut ke Al-Fil");
assert.match(nodes.meta.textContent,/Mushaf #105/);
assert.match(body.textContent,/Shahih Muslim 1355a/);
assert.match(body.textContent,/Ayat retrospektif/);
clickByText(body,"Lanjut ke Al-Falaq");
assert.match(nodes.meta.textContent,/Mushaf #113/);
assert.match(body.textContent,/Shahih Muslim 814a/);
assert.match(body.textContent,/tidak membenarkan tuduhan/);
clickByText(body,"Lanjut ke An-Nas");
assert.match(nodes.meta.textContent,/Mushaf #114/);
assert.match(body.textContent,/Pikiran mengganggu/);
assert.match(body.textContent,/Shahih al-Bukhari 5017/);
clickByText(body,"Lanjut ke Al-Ikhlas");
assert.match(nodes.meta.textContent,/Mushaf #112/);
assert.match(body.textContent,/keduanya daif/);
assert.match(body.textContent,/Jami‘ at-Tirmidzi 2901/);
clickByText(body,"Lanjut ke An-Najm");
assert.match(nodes.meta.textContent,/Mushaf #53/);
assert.match(body.textContent,/Shahih al-Bukhari 4863/);
assert.match(body.textContent,/Shahih Muslim 177a/);
clickByText(body,"Lanjut ke ‘Abasa");
assert.match(nodes.meta.textContent,/Mushaf #80/);
assert.match(body.textContent,/Jami‘ at-Tirmidzi 3331/);
assert.match(body.textContent,/Shahih al-Bukhari 617/);
clickByText(body,"Lanjut ke Al-Qadr");
assert.match(nodes.meta.textContent,/Mushaf #97/);
assert.match(body.textContent,/Shahih al-Bukhari 2026/);
clickByText(body,"Lanjut ke Asy-Syams");
assert.match(nodes.meta.textContent,/Mushaf #91/);
assert.match(body.textContent,/Shahih Muslim 2722/);
assert.match(body.textContent,/Rujukan · Bahasa Indonesia/);
assert.match(body.textContent,/ketakwaan serta penyucian jiwa/);
clickByText(body,"Lanjut ke Al-Buruj");
assert.match(nodes.meta.textContent,/Mushaf #85/);
assert.match(body.textContent,/Shahih Muslim 3005/);
assert.match(body.textContent,/Shahih al-Bukhari 3612/);
assert.match(body.textContent,/Terjemahan Indonesia Bukhari 6952/);
assert.match(body.textContent,/Jami‘ at-Tirmidzi 307/);
clickByText(body,"Lanjut ke At-Tin");
assert.match(nodes.meta.textContent,/Mushaf #95/);
assert.match(body.textContent,/kajian sejarah mendalam surah ini belum tersedia/);
clickByText(body,"Jejak Wahyu · Alur tema");
clickByText(body,"Perjalanan Makkah–Madinah");
assert.match(body.textContent,/Ayat retrospektif/);
assert.match(body.textContent,/Fathu Makkah/);
assert.match(body.textContent,/Wahyu dipelajari di Madinah sebelum kedatangan Nabi/);
assert.match(body.textContent,/Abu Bakar dan pembebasan Bilal/);
assert.match(body.textContent,/Bukan sebab turun/);
assert.match(body.textContent,/Adzan dan panggilan ibadah bersama di Madinah/);
assert.match(body.textContent,/Salman dan Abu Darda/);
assert.match(body.textContent,/Abu Talha menyedekahkan kebun/);
assert.match(body.textContent,/Ibadah kurban dan pertolongan/);
assert.match(body.textContent,/Jamuan keluarga Ansar/);
assert.match(body.textContent,/Pesan awal Madinah: salam, makanan, dan salat malam/);
assert.match(body.textContent,/Asma menjaga hubungan dengan ibu/);
assert.match(body.textContent,/Khutbah Fathu Makkah: kemenangan/);
assert.match(body.textContent,/Imam Masjid Quba dan kecintaan/);
assert.match(body.textContent,/Tiga surah perlindungan dalam kehidupan keluarga Nabi/);
assert.match(body.textContent,/Doa perlindungan hingga sakit terakhir Rasulullah/);
assert.match(body.textContent,/Pembacaan An-Najm dan sujud/);
assert.match(body.textContent,/Koreksi prioritas dakwah dalam kisah Ibn Ummi Maktum/);
assert.match(body.textContent,/Ibn Ummi Maktum mengemban amanah adzan/);
assert.match(body.textContent,/I‘tikaf Ramadan terpelihara hingga akhir hayat/);
assert.match(body.textContent,/Rasulullah membimbing Mu‘adz/);
assert.match(body.textContent,/Pelajaran Al-Hijr/);
assert.match(body.textContent,/Khabbab mengadu kepada Rasulullah/);
assert.match(body.textContent,/Persaudaraan Muhajirin dan Ansar/);
assert.match(body.textContent,/Al-Buruj dan Ath-Thariq dibaca/);
nodes.close.click();
assert.equal(nodes.period.value,"Madaniyah");
assert.equal(nodes.grid.children.length,28);
nodes.period.value=""; nodes.period.oninput(); nodes.fav.click();
assert.equal(nodes.grid.children.length,1);
nodes.grid.children[0].click();
assert.equal(find(body,e=>e.tagName==="textarea").value,"Uji catatan");
assert.match(body.textContent,/Hapus penanda/);
nodes.close.click();nodes.fav.click();nodes.special.click();
assert.ok(nodes.grid.children.length>0&&nodes.grid.children.length<114);
console.log("Lulus: render katalog 114, filter Madaniyah, alur 28 surah, kajian 27 surah (481 ayat), navigasi hingga At-Tin, timeline, penanda, catatan, dan filter lama (simulasi DOM).");
