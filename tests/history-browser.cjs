// Run: node tests/history-browser.cjs (requires Playwright and Chromium).
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const mime = {
  ".js": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png",
};
// Upgrade uses exact versioned shell/app/worker (and prior study scripts) from git.
const upgradeFixtures = [];
for (const [version,ref,dir,files] of [
  ["9",process.env.V9_REF,process.env.V9_FIXTURE_DIR,["index.html","app.js","sw.js","install.js"]],
  ["10.9",process.env.V109_REF,process.env.V109_FIXTURE_DIR,["index.html","app.js","sw.js","install.js","history.js","history-ui.js","perbarui.html"]],
  ["10.10",process.env.V1010_REF,process.env.V1010_FIXTURE_DIR,["index.html","app.js","sw.js","install.js","history.js","history-ui.js","perbarui.html"]],
  ["10.11",process.env.V1011_REF,process.env.V1011_FIXTURE_DIR,["index.html","app.js","sw.js","install.js","history.js","history-ui.js","perbarui.html"]],
  ["10.12",process.env.V1012_REF,process.env.V1012_FIXTURE_DIR,["index.html","app.js","sw.js","install.js","history.js","history-ui.js","perbarui.html"]],
  ["10.13",process.env.V1013_REF,process.env.V1013_FIXTURE_DIR,["index.html","app.js","sw.js","install.js","history.js","history-ui.js","perbarui.html"]],
  ["10.14",process.env.V1014_REF,process.env.V1014_FIXTURE_DIR,["index.html","app.js","sw.js","install.js","history.js","history-ui.js","perbarui.html"]],
]) {
  if (!ref && !dir) continue;
  const oldFiles = new Map();
  for (const file of files) {
    const contents = dir ? fs.readFileSync(path.join(dir,file))
      : execFileSync("git",["show",ref+":"+file],{cwd:root});
    oldFiles.set(path.join(root,file),contents);
  }
  upgradeFixtures.push({version,oldFiles});
}
let servedOldFiles = null;
const server = http.createServer((req, res) => {
  const file = path.resolve(root, "." + new URL(req.url, "http://localhost").pathname.replace(/\/$/, "/index.html"));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, {"Content-Type": mime[path.extname(file)] || "text/plain; charset=utf-8", "Cache-Control": "no-store"});
  if (servedOldFiles?.has(file)) res.end(servedOldFiles.get(file));
  else fs.createReadStream(file).pipe(res);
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
      assert.equal(await page.locator(".history-flow > li").count(), 34);
      assert.match(await page.locator("#content").innerText(), /33 dari 114/);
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
      assert.equal(await page.locator(".history-panel .history-event").count(), 7);
      const najmLast = page.locator(".history-panel .history-event").last();
      await najmLast.locator(":scope > summary").click();
      assert.match(await najmLast.innerText(), /bukan bukti bahwa setiap pendengar menjadi muslim/);
      await najmLast.locator(".history-sources > summary").click();
      assert.equal(await najmLast.locator('a[href="https://sunnah.com/bukhari:4863"]').isVisible(), true);
      await page.getByRole("button", {name:"Lanjut ke ‘Abasa"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #80/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 5);
      const abasaFirst = page.locator(".history-panel .history-event").first();
      await abasaFirst.locator(".history-sources > summary").click();
      assert.equal(await abasaFirst.locator('a[href="https://sunnah.com/tirmidhi:3331"]').isVisible(), true);
      const abasaSecond = page.locator(".history-panel .history-event").nth(1);
      await abasaSecond.locator(":scope > summary").click();
      await abasaSecond.locator(".history-sources > summary").click();
      assert.equal(await abasaSecond.locator('a[href="https://sunnah.com/bukhari:617"]').isVisible(), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Qadr"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #97/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      const qadrLast = page.locator(".history-panel .history-event").last();
      await qadrLast.locator(":scope > summary").click();
      await qadrLast.locator(".history-sources > summary").click();
      assert.equal(await qadrLast.locator('a[href="https://sunnah.com/bukhari:2026"]').isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Asy-Syams"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #91/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 5);
      const shamsTazkiyah = page.locator(".history-panel .history-event").nth(2);
      await shamsTazkiyah.locator(":scope > summary").click();
      await shamsTazkiyah.locator(".history-sources > summary").click();
      assert.match(await shamsTazkiyah.locator(".history-sources").innerText(), /ketakwaan serta penyucian jiwa/);
      assert.equal(await shamsTazkiyah.locator('a[href="https://sunnah.com/muslim:2722"]').isVisible(), true);
      assert.equal(await shamsTazkiyah.locator('a[href="https://hadeethenc.com/id/browse/hadith/5878"]').isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Buruj"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #85/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 6);
      const burujTrial = page.locator(".history-panel .history-event").nth(1);
      await burujTrial.locator(":scope > summary").click();
      await burujTrial.locator(".history-sources > summary").click();
      assert.match(await burujTrial.innerText(), /QS 16:106/);
      assert.equal(await burujTrial.locator('a[href="https://sunnah.com/muslim:3005"]').isVisible(), true);
      assert.equal(await burujTrial.locator('a[href="https://sunnah.com/bukhari:3612"]').isVisible(), true);
      const burujJustice = page.locator(".history-panel .history-event").nth(2);
      await burujJustice.locator(":scope > summary").click();
      await burujJustice.locator(".history-sources > summary").click();
      assert.match(await burujJustice.locator(".history-sources").innerText(), /menolong orang yang dizalimi dan menghentikan orang yang berbuat zalim dari tindakannya/);
      assert.equal(await burujJustice.locator('a[href="https://hadeethenc.com/id/browse/hadith/4236"]').isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      const burujLast = page.locator(".history-panel .history-event").last();
      await burujLast.locator(":scope > summary").click();
      await burujLast.locator(".history-sources > summary").click();
      assert.equal(await burujLast.locator('a[href="https://sunnah.com/tirmidhi:307"]').isVisible(), true);
      await page.getByRole("button", {name:"Lanjut ke At-Tin"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #95/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 5);
      const tinDignity = page.locator(".history-panel .history-event").nth(1);
      await tinDignity.locator(":scope > summary").click();
      await tinDignity.locator(".history-sources > summary").click();
      assert.equal(await tinDignity.locator('a[href="https://hadeethenc.com/id/browse/hadith/4555"]').isVisible(), true);
      assert.match(await tinDignity.innerText(), /Tidak merendahkan orang karena disabilitas/);
      const tinDifference = page.locator(".history-panel .history-event").nth(2);
      await tinDifference.locator(":scope > summary").click();
      assert.match(await tinDifference.innerText(), /Ibn Jarir memilih pendapat usia renta/);
      const tinPrayer = page.locator(".history-panel .history-event").nth(3);
      await tinPrayer.locator(":scope > summary").click();
      await tinPrayer.locator(".history-sources > summary").click();
      assert.equal(await tinPrayer.locator('a[href="https://sunnah.com/bukhari:767"]').isVisible(), true);
      assert.equal(await tinPrayer.locator('a[href="https://sunnah.com/bukhari:2996"]').isVisible(), true);
      const tinFath = page.locator(".history-panel .history-event").last();
      await tinFath.locator(":scope > summary").click();
      await tinFath.locator(".history-sources > summary").click();
      assert.equal(await tinFath.locator('a[href="https://sunnah.com/bukhari:4304"]').isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Quraisy"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #106/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      const quraisyTrade = page.locator(".history-panel .history-event").nth(1);
      await quraisyTrade.locator(":scope > summary").click();
      await quraisyTrade.locator(".history-sources > summary").click();
      for(const url of ["https://sunnah.com/bukhari:3937","https://sunnah.com/bukhari:2079","https://sunnah.com/muslim:102"])
        assert.equal(await quraisyTrade.locator('a[href="'+url+'"]').isVisible(),true);
      const quraisyFath=page.locator(".history-panel .history-event").nth(2);
      await quraisyFath.locator(":scope > summary").click();
      await quraisyFath.locator(".history-sources > summary").click();
      assert.equal(await quraisyFath.locator('a[href="https://sunnah.com/bukhari:4287"]').isVisible(),true);
      const quraisyHealth=page.locator(".history-panel .history-event").last();
      await quraisyHealth.locator(":scope > summary").click();
      await quraisyHealth.locator(".history-sources > summary").click();
      for(const url of ["https://hadeethenc.com/id/browse/hadith/5840","https://hadeethenc.com/id/browse/hadith/5808","https://sunnah.com/bukhari:1889"])
        assert.equal(await quraisyHealth.locator('a[href="'+url+'"]').isVisible(),true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Qari'ah"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #101/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 4);
      const qariahAmal=page.locator(".history-panel .history-event").nth(2);
      await qariahAmal.locator(":scope > summary").click();
      await qariahAmal.locator(".history-sources > summary").click();
      for(const url of ["https://sunnah.com/bukhari:6406","https://sunnah.com/tirmidhi:2002","https://sunnah.com/muslim:1017","https://sunnah.com/bukhari:6463","https://hadeethenc.com/id/browse/hadith/5371"])
        assert.equal(await qariahAmal.locator('a[href="'+url+'"]').isVisible(),true);
      assert.match(await qariahAmal.innerText(),/bukan amal semata/);
      const qariahHak=page.locator(".history-panel .history-event").last();
      await qariahHak.locator(":scope > summary").click();
      await qariahHak.locator(".history-sources > summary").click();
      for(const url of ["https://sunnah.com/muslim:2581","https://sunnah.com/bukhari:2449","https://sunnah.com/muslim:1218a","https://hadeethenc.com/id/browse/hadith/6454"])
        assert.equal(await qariahHak.locator('a[href="'+url+'"]').isVisible(),true);
      assert.match(await qariahHak.innerText(),/Tidak menghakimi individu/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("button", {name:"Lanjut ke Al-Qiyamah"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #75/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 7);
      for (const [index, urls] of [
        [1, ["https://sunnah.com/bukhari:4418","https://quran.nu.or.id/at-taubah/118"]],
        [2, ["https://sunnah.com/bukhari:5","https://sunnah.com/bukhari:4929","https://sunnah.com/muslim:448a","https://sunnah.com/bukhari:4998"]],
        [4, ["https://sunnah.com/muslim:1631","https://hadeethenc.com/id/browse/hadith/65566?note=1"]]
      ]) {
        const unit=page.locator(".history-panel .history-event").nth(index);
        await unit.locator(":scope > summary").click();
        await unit.locator(".history-sources > summary").click();
        for (const url of urls) assert.equal(await unit.locator('a[href="'+url+'"]').isVisible(),true);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.getByRole("button",{name:"Lanjut ke Al-Humazah"}).click();
      assert.match(await page.locator("#meta").innerText(),/Mushaf #104/);
      assert.equal(await page.locator(".history-panel .history-event").count(),3);
      const humLisan=page.locator(".history-panel .history-event").first();
      await humLisan.locator(".history-sources > summary").click();
      for(const url of ["https://sunnah.com/muslim:2589","https://hadeethenc.com/id/browse/hadith/5326?note=1","https://sunnah.com/abudawud:4875","https://quran.nu.or.id/an-nisa/148"])
        assert.equal(await humLisan.locator('a[href="'+url+'"]').isVisible(),true);
      const humHarta=page.locator(".history-panel .history-event").nth(1);
      await humHarta.locator(":scope > summary").click();
      await humHarta.locator(".history-sources > summary").click();
      for(const url of ["https://sunnah.com/bukhari:6446","https://hadeethenc.com/id/browse/hadith/3852","https://sunnah.com/tirmidhi:3703"])
        assert.equal(await humHarta.locator('a[href="'+url+'"]').isVisible(),true);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.getByRole("button",{name:"Lanjut ke Al-Mursalat"}).click();
      assert.match(await page.locator("#meta").innerText(),/Mushaf #77/);
      assert.equal(await page.locator(".history-panel .history-event").count(),8);
      for(const [index,urls] of [
        [0,["https://sunnah.com/bukhari:1830","https://sunnah.com/bukhari:4934"]],
        [4,["https://sunnah.com/bukhari:2778","https://sunnah.com/tirmidhi:3703","https://hadeethenc.com/id/browse/hadith/3911"]],
        [7,["https://sunnah.com/bukhari:763","https://sunnah.com/bukhari:4429","https://quran.nu.or.id/al-mursalat/48"]]
      ]) {
        const unit=page.locator(".history-panel .history-event").nth(index);
        if(index!==0) await unit.locator(":scope > summary").click();
        await unit.locator(".history-sources > summary").click();
        for(const url of urls) assert.equal(await unit.locator('a[href="'+url+'"]').isVisible(),true);
      }
      assert.match(await page.locator(".history-panel .history-event").last().innerText(),/Ikhtilaf ayat 48/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.getByRole("button",{name:"Lanjut ke Qaf"}).click();
      assert.match(await page.locator("#meta").innerText(),/Mushaf #50/);
      assert.match(await page.locator(".history-panel").innerText(),/belum tersedia/);
      await page.getByRole("button", {name:"Jejak Wahyu · Alur tema"}).click();
      await page.getByRole("button", {name:"Perjalanan Makkah–Madinah"}).click();
      assert.equal(await page.locator(".history-flow > li").count(), 6);
      assert.equal(await page.locator(".history-event").count(), 51);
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
      for (const [title, book, number] of [["Abu Talha menyedekahkan kebun", "bukhari", "1461"], ["Ibadah kurban dan pertolongan", "bukhari", "5569"], ["Jamuan keluarga Ansar", "muslim", "2038a"], ["Pesan awal Madinah: salam", "tirmidhi", "2485"], ["Asma menjaga hubungan dengan ibu", "bukhari", "3183"], ["Khutbah Fathu Makkah: kemenangan", "muslim", "1355a"], ["Imam Masjid Quba dan kecintaan", "tirmidhi", "2901"], ["Tiga surah perlindungan dalam kehidupan keluarga Nabi", "bukhari", "5017"], ["Doa perlindungan hingga sakit terakhir Rasulullah", "bukhari", "4439"], ["Pembacaan An-Najm dan sujud", "bukhari", "4863"], ["Ibn Ummi Maktum mengemban amanah adzan", "bukhari", "617"], ["I‘tikaf Ramadan terpelihara hingga akhir hayat", "bukhari", "2026"]]) {
        const actual = page.locator(".history-event").filter({hasText:title});
        assert.equal(await actual.count(), 1);
        await actual.locator(":scope > summary").click();
        await actual.locator(".history-sources > summary").click();
        const link = actual.locator('a[href="https://sunnah.com/' + book + ':' + number + '"]');
        assert.equal(await link.isVisible(), true);
        assert.match(await actual.innerText(), /bukan sebab turun/);
        await actual.locator(":scope > summary").click();
      }
      for(const [title,url] of [
        ["Ibn Mas‘ud menyimak Al-Mursalat ketika wahyu diterima di Mina","https://sunnah.com/bukhari:1830"],
        ["Rasulullah mengoreksi penghinaan terhadap Safiyyah","https://sunnah.com/abudawud:4875"],
        ["Utsman bin Affan menyediakan sumur Rumah","https://sunnah.com/tirmidhi:3703"],
        ["Al-Mursalat dibaca dalam Magrib hingga akhir risalah","https://sunnah.com/bukhari:4429"]
      ]) {
        const actual=page.locator(".history-event").filter({hasText:title});
        assert.equal(await actual.count(),1);
        await actual.locator(":scope > summary").click();
        await actual.locator(".history-sources > summary").click();
        assert.equal(await actual.locator('a[href="'+url+'"]').isVisible(),true);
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
      assert.equal(await page.locator(".history-flow > li").count(), 34);
      assert.match(await page.locator("#content").innerText(), /33 dari 114/);
      await page.locator(".history-flow > li").nth(31).getByRole("button", {name:"Buka kajian surah"}).click();
      assert.match(await page.locator("#meta").innerText(), /Mushaf #104/);
      assert.equal(await page.locator(".history-panel .history-event").count(), 3);
      await page.getByRole("button",{name:"Lanjut ke Al-Mursalat"}).click();
      assert.match(await page.locator("#meta").innerText(),/Mushaf #77/);
      assert.equal(await page.locator(".history-panel .history-event").count(),8);
      await ctx.close();
      console.log("Lulus:", mode, viewport.width + "px", "filter lama, alur tema, navigasi, catatan, penanda, dan offline.");
    }
    for (const {version,oldFiles} of upgradeFixtures) {
      servedOldFiles = oldFiles;
      const note = "Catatan dari V"+version;
      const oldCache = "tartib-nuzul-"+version;
      const ctx = await browser.newContext({viewport:{width:360,height:780}});
      await ctx.route("**/rest/v1/tartib_surah?**", route=>route.abort());
      const old = await ctx.newPage();
      old.on("pageerror",e=>errors.push(e.message));
      await old.goto(url);
      await old.waitForFunction(()=>document.querySelectorAll("#grid .card").length===114);
      assert.ok((await old.locator(".credits").innerText()).includes("Versi "+version));
      await old.waitForFunction(()=>!!navigator.serviceWorker.controller);
      // Save a favorite and note under the old release using the existing UI, not direct storage injection.
      await old.locator("#grid .card").first().click();
      assert.match(await old.locator("#meta").innerText(), /Mushaf #96/);
      await old.locator("#save").click();
      await old.locator("textarea").fill(note);
      assert.equal(await old.evaluate(()=>localStorage.getItem("tartib.note.mushaf.96")), note);
      assert.deepEqual(await old.evaluate(()=>JSON.parse(localStorage.getItem("tartib.saved"))),[96]);
      // Simulate rollout with the old version still open (including installed PWA windows).
      servedOldFiles = null;
      // Let the update page itself request the fresh worker; do not prime the
      // update with internal browser APIs. The previous cache must be present.
      assert.ok((await old.evaluate(()=>caches.keys())).includes(oldCache));
      const fresh = await ctx.newPage();
      fresh.on("pageerror",e=>errors.push(e.message));
      await fresh.goto(url+"perbarui.html");
      await ctx.setOffline(true);
      await fresh.waitForFunction(()=>!navigator.onLine);
      await fresh.getByRole("button",{name:"Perbarui sekarang"}).click();
      assert.match(await fresh.locator("#status").innerText(),/offline/);
      await ctx.setOffline(false);
      await fresh.waitForFunction(()=>navigator.onLine);
      await fresh.getByRole("button",{name:"Perbarui sekarang"}).click();
      await fresh.getByText("Berhasil — versi 10.15 aktif.",{exact:false}).waitFor({timeout:65000});
      await fresh.getByRole("link",{name:"Buka Tartib Nuzul"}).click();
      await fresh.waitForFunction(()=>document.querySelectorAll("#grid .card").length===114);
      assert.match(await fresh.locator(".credits").innerText(),/Versi 10\.15/);
      await fresh.waitForFunction(async oldCache=>!!navigator.serviceWorker.controller && (await caches.keys()).includes("tartib-nuzul-10.15") && !(await caches.keys()).includes(oldCache),oldCache);
      assert.ok((await old.locator(".credits").innerText()).includes("Versi "+version));
      assert.equal(await old.locator("textarea").inputValue(),note);
      await old.close();
      await fresh.locator("#fav").click();
      assert.equal(await fresh.locator("#grid .card").count(),1);
      await fresh.locator("#grid .card").first().click();
      assert.equal(await fresh.locator("textarea").inputValue(),note);
      assert.match(await fresh.locator("#save").innerText(),/Hapus penanda/);
      await fresh.locator("#close").click();
      // Checking an already updated device is idempotent.
      await fresh.locator("#update-app").click();
      await fresh.getByRole("button", {name:"Perbarui sekarang"}).click();
      await fresh.getByText("Berhasil — versi 10.15 aktif.",{exact:false}).waitFor({timeout:65000});
      await fresh.getByRole("link",{name:"Buka Tartib Nuzul"}).click();
      await fresh.waitForFunction(()=>document.querySelectorAll("#grid .card").length===114);
      await ctx.setOffline(true);
      await fresh.reload();
      await fresh.waitForFunction(()=>document.querySelectorAll("#grid .card").length===114);
      assert.match(await fresh.locator(".credits").innerText(),/Versi 10.15/);
      await fresh.locator("#history").click();
      assert.match(await fresh.locator("#content").innerText(),/33 dari 114/);
      await ctx.close();
      console.log("Lulus: pembaruan manual V"+version+" → V10.15 dengan jendela lama terbuka, pemeriksaan ulang, data pribadi utuh, cache dan offline.");
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
}
test().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
