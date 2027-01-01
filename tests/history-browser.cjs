// Run: node tests/history-browser.cjs (requires Playwright and Chromium).
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const mime = {
  ".js": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png",
};
const server = http.createServer((req, res) => {
  const file = path.resolve(root, "." + new URL(req.url, "http://localhost").pathname.replace(/\/$/, "/index.html"));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, {"Content-Type": mime[path.extname(file)] || "text/plain; charset=utf-8", "Cache-Control": "no-store"});
  fs.createReadStream(file).pipe(res);
});
async function test() {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {}),
    headless: true, args: ["--no-sandbox"],
  });
  try {
    const errors = [];
    const catalog = vm.runInNewContext(fs.readFileSync(path.join(root, "data.js"), "utf8") + "\n;catalog");
    for (const [viewport, mode] of [[{width: 360, height: 780}, "fallback"], [{width: 1280, height: 900}, "mock-cloud"]]) {
      const ctx = await browser.newContext({viewport});
      // Never request the real database. Either simulate failure or valid catalog response.
      await ctx.route("**/rest/v1/tartib_surah?**", route => mode === "fallback" ? route.abort() : route.fulfill({json: catalog}));
      const page = await ctx.newPage();
      page.on("pageerror", e => errors.push(e.message));
      await page.goto(url);
      await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 114);
      await page.waitForFunction(mode => document.getElementById("source").textContent.includes(mode === "fallback" ? "Supabase tidak tersedia" : "Katalog Supabase"), mode);
      await page.locator("#period").selectOption("Madaniyah");
      assert.equal(await page.locator("#grid .card").count(), 28);
      await page.locator("#history").click();
      await page.getByRole("heading", {name: "Jejak Wahyu", exact: true}).waitFor();
      assert.equal(await page.locator(".history-flow > li").count(), 23);
      assert.match(await page.locator("#content").innerText(), /22 dari 114/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (process.env.HISTORY_SHOTS) await page.screenshot({path: path.join(process.env.HISTORY_SHOTS, mode + "-flow.png")});
      await page.locator(".history-flow > li").first().getByRole("button", {name:"Buka kajian surah"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #96/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      assert.match(await page.locator(".history-panel").innerText(), /Tarbiyah.*Ibadah|Tarbiyah.*ibadah/s);
      await page.locator(".history-panel .history-event").last().locator(":scope > summary").click();
      assert.match(await page.locator(".history-panel .history-event").last().innerText(), /Batas kesimpulan/);
      await page.locator("#save").click();
      await page.locator("textarea").fill("Catatan pengujian");
      assert.equal(await page.evaluate(() => localStorage.getItem("tartib.note.mushaf.96")), "Catatan pengujian");
      if (process.env.HISTORY_SHOTS) {
        await page.locator("#modal").evaluate(m=>m.scrollTop=0);
        await page.screenshot({path: path.join(process.env.HISTORY_SHOTS, mode + "-alaq.png")});
      }
      await page.getByRole("button", {name:"Lanjut ke Al-Qalam"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #68/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 6);
      await page.getByRole("button", {name:"Lanjut ke Al-Muzzammil"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #73/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 5);
      await page.getByRole("button", {name:"Lanjut ke Al-Muddatsir"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #74/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 7);
      await page.getByRole("button", {name:"Lanjut ke Al-Fatihah"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #1/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      await page.getByRole("button", {name:"Lanjut ke Al-Masad"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #111/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      await page.getByRole("button", {name:"Lanjut ke At-Takwir"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #81/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 6);
      await page.locator(".history-panel .history-event").nth(1).locator(":scope > summary").click();
      assert.match(await page.locator(".history-panel .history-event").nth(1).innerText(), /perlindungan|melindungi/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Al-A‘la"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #87/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 5);
      await page.locator(".history-panel .history-event").nth(3).locator(":scope > summary").click();
      assert.match(await page.locator(".history-panel .history-event").nth(3).innerText(), /Falah melalui tazkiyah/);
      await page.getByRole("button", {name:"Lanjut ke Al-Lail"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #92/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 5);
      await page.getByRole("button", {name:"Lanjut ke Al-Fajr"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #89/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 6);
      await page.getByRole("button", {name:"Lanjut ke Adh-Dhuha"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #93/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      assert.equal(await page.locator(".history-panel .history-event").first().evaluate(e => e.open), true);
      const dhuhaUnit = page.locator(".history-panel .history-event").first();
      await dhuhaUnit.locator(".history-sources > summary").click();
      for (const number of ["4950", "4951"]) {
        const link = dhuhaUnit.getByRole("link", {name: new RegExp("Shahih al-Bukhari " + number)});
        assert.equal(await link.isVisible(), true);
        assert.equal(await link.getAttribute("href"), "https://sunnah.com/bukhari:" + number);
      }
      await page.getByRole("button", {name:"Lanjut ke Asy-Syarh"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #94/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      await page.getByRole("button", {name:"Lanjut ke Al-‘Ashr"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #103/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      await page.locator(".history-panel .history-event").last().locator(":scope > summary").click();
      assert.match(await page.locator(".history-panel .history-event").last().innerText(), /timbal balik/);
      const ashrUnit = page.locator(".history-panel .history-event").last();
      await ashrUnit.locator(".history-sources > summary").click();
      const ashrLink = ashrUnit.getByRole("link", {name:/Shahih al-Bukhari 1968/});
      assert.equal(await ashrLink.isVisible(), true);
      assert.equal(await ashrLink.getAttribute("href"), "https://sunnah.com/bukhari:1968");
      await page.getByRole("button", {name:"Lanjut ke Al-‘Adiyat"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #100/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      assert.match(await page.locator(".history-panel .history-event").first().innerText(), /unta/);
      await page.locator(".history-panel .history-event").nth(1).locator(":scope > summary").click();
      const adiyatUnit = page.locator(".history-panel .history-event").nth(1);
      await adiyatUnit.locator(".history-sources > summary").click();
      const talhaLink = adiyatUnit.getByRole("link", {name:/Shahih al-Bukhari 1461/});
      assert.equal(await talhaLink.isVisible(), true);
      assert.equal(await talhaLink.getAttribute("href"), "https://sunnah.com/bukhari:1461");
      await page.getByRole("button", {name:"Lanjut ke Al-Kautsar"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #108/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      const kautsarUnit = page.locator(".history-panel .history-event").first();
      assert.equal(await kautsarUnit.evaluate(e=>e.open), true);
      await kautsarUnit.locator(".history-sources > summary").click();
      const anasLink = kautsarUnit.getByRole("link", {name:/Shahih Muslim 400a/});
      assert.equal(await anasLink.isVisible(), true);
      assert.equal(await anasLink.getAttribute("href"), "https://sunnah.com/muslim:400a");
      await page.getByRole("button", {name:"Lanjut ke At-Takatsur"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #102/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      await page.locator(".history-panel .history-event").last().locator(":scope > summary").click();
      const takatsurUnit = page.locator(".history-panel .history-event").last();
      assert.match(await takatsurUnit.innerText(), /pertanggungjawaban|amanah/);
      await takatsurUnit.locator(".history-sources > summary").click();
      const foodLink = takatsurUnit.getByRole("link", {name:/Shahih Muslim 2038a/});
      assert.equal(await foodLink.isVisible(), true);
      assert.equal(await foodLink.getAttribute("href"), "https://sunnah.com/muslim:2038a");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Ma‘un"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #107/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      const maunUnit = page.locator(".history-panel .history-event").first();
      assert.equal(await maunUnit.evaluate(e=>e.open), true);
      await maunUnit.locator(".history-sources > summary").click();
      const salamLink = maunUnit.locator('a[href="https://sunnah.com/tirmidhi:2485"]');
      assert.equal(await salamLink.isVisible(), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Kafirun"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #109/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      const kafirunUnit = page.locator(".history-panel .history-event").last();
      await kafirunUnit.locator(":scope > summary").click();
      assert.match(await kafirunUnit.innerText(), /tidak memerintahkan pemaksaan agama/);
      await kafirunUnit.locator(".history-sources > summary").click();
      assert.equal(await kafirunUnit.locator('a[href="https://sunnah.com/bukhari:3183"]').isVisible(), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Fil"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #105/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      assert.match(await page.locator(".history-panel .history-event").first().innerText(), /Ayat retrospektif/);
      const filUnit = page.locator(".history-panel .history-event").last();
      await filUnit.locator(":scope > summary").click();
      await filUnit.locator(".history-sources > summary").click();
      assert.equal(await filUnit.locator('a[href="https://sunnah.com/muslim:1355a"]').isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Falaq"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #113/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      const falaqUnit = page.locator(".history-panel .history-event").first();
      await falaqUnit.locator(".history-sources > summary").click();
      assert.equal(await falaqUnit.locator('a[href="https://sunnah.com/muslim:814a"]').isVisible(), true);
      const falaqSecond = page.locator(".history-panel .history-event").nth(1);
      await falaqSecond.locator(":scope > summary").click();
      assert.match(await falaqSecond.innerText(), /tidak membenarkan tuduhan/);
      await page.getByRole("button", {name:"Lanjut ke An-Nas"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #114/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      const nasSecond = page.locator(".history-panel .history-event").nth(1);
      await nasSecond.locator(":scope > summary").click();
      assert.match(await nasSecond.innerText(), /tidak otomatis/);
      await nasSecond.locator(".history-sources > summary").click();
      assert.equal(await nasSecond.locator('a[href="https://sunnah.com/bukhari:5017"]').isVisible(), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Ikhlas"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #112/);
      assert.match(await page.locator("#content").innerText(), /keduanya daif/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      const ikhlasFirst = page.locator(".history-panel .history-event").first();
      await ikhlasFirst.locator(".history-sources > summary").click();
      assert.equal(await ikhlasFirst.locator('a[href="https://sunnah.com/tirmidhi:3365"]').isVisible(), true);
      const ikhlasSecond = page.locator(".history-panel .history-event").nth(1);
      await ikhlasSecond.locator(":scope > summary").click();
      await ikhlasSecond.locator(".history-sources > summary").click();
      assert.equal(await ikhlasSecond.locator('a[href="https://sunnah.com/tirmidhi:2901"]').isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke An-Najm"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #53/);
      assert.match(await page.locator(".history-panel").innerText(), /belum tersedia/);
      await page.getByRole("button", {name:"Jejak Wahyu · Alur tema"}).click();
      await page.getByRole("button", {name:"Perjalanan Makkah–Madinah"}).click();
      assert.equal(await page.locator(".history-flow > li").count(), 6);
      assert.equal(await page.locator(".history-event").count(), 29);
      for (const [title, number] of [["Adzan dan panggilan ibadah bersama di Madinah", "604"], ["Salman dan Abu Darda", "1968"]]) {
        const event = page.locator(".history-event").filter({hasText:title});
        await event.locator(":scope > summary").click();
        await event.locator(".history-sources > summary").click();
        const link = event.getByRole("link", {name: new RegExp("Shahih al-Bukhari " + number)});
        assert.equal(await link.isVisible(), true);
        assert.equal(await link.getAttribute("href"), "https://sunnah.com/bukhari:" + number);
        assert.match(await event.innerText(), /bukan sebab turun/);
        await event.locator(":scope > summary").click();
      }
      for (const [title, book, number] of [["Abu Talha menyedekahkan kebun", "bukhari", "1461"], ["Ibadah kurban dan pertolongan", "bukhari", "5569"], ["Jamuan keluarga Ansar", "muslim", "2038a"], ["Pesan awal Madinah: salam", "tirmidhi", "2485"], ["Asma menjaga hubungan dengan ibu", "bukhari", "3183"], ["Khutbah Fathu Makkah: kemenangan", "muslim", "1355a"], ["Imam Masjid Quba dan kecintaan", "tirmidhi", "2901"], ["Tiga surah perlindungan dalam kehidupan keluarga Nabi", "bukhari", "5017"], ["Doa perlindungan hingga sakit terakhir Rasulullah", "bukhari", "4439"]]) {
        const actual = page.locator(".history-event").filter({hasText:title});
        assert.equal(await actual.count(), 1);
        await actual.locator(":scope > summary").click();
        await actual.locator(".history-sources > summary").click();
        const link = actual.locator('a[href="https://sunnah.com/' + book + ':' + number + '"]');
        assert.equal(await link.isVisible(), true);
        assert.match(await actual.innerText(), /bukan sebab turun/);
        await actual.locator(":scope > summary").click();
      }
      const preHijrah = page.locator(".history-event").filter({hasText:"Wahyu dipelajari di Madinah sebelum kedatangan Nabi"});
      await preHijrah.locator(":scope > summary").click();
      assert.match(await preHijrah.innerText(), /3925/);
      assert.match(await preHijrah.innerText(), /bukan sebab turun/);
      await preHijrah.locator(":scope > summary").click();
      await page.getByText("Hijrah Rasulullah ke Madinah", {exact: true}).click();
      assert.match(await page.locator(".history-event[open]").innerText(), /Ayat retrospektif/);
      await page.locator("#close").click();
      assert.equal(await page.locator("#period").inputValue(), "Madaniyah");
      assert.equal(await page.locator("#grid .card").count(), 28);
      await page.locator("#period").selectOption("");
      await page.locator("#fav").click();
      assert.equal(await page.locator("#grid .card").count(), 1);
      await page.locator("#grid .card").first().click();
      assert.equal(await page.locator("textarea").inputValue(), "Catatan pengujian");
      await page.locator("#close").click();
      await page.locator("#fav").click();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await ctx.setOffline(true);
      await page.reload();
      await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 114);
      await page.locator("#history").click();
      assert.equal(await page.locator(".history-flow > li").count(), 23);
      assert.match(await page.locator("#content").innerText(), /22 dari 114/);
      await page.locator(".history-flow > li").nth(21).getByRole("button", {name:"Buka kajian surah"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #112/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      await ctx.close();
      console.log("Lulus:", mode, viewport.width + "px", "filter lama, alur tema, navigasi, catatan, penanda, dan offline.");
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
}
test().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
