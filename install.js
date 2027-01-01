(() => {
  const button = document.getElementById("install");
  const guide = document.getElementById("guide");
  const status = document.getElementById("offline");
  let pending;
  function showGuide(show) {
    guide.hidden = !show;
    button.setAttribute("aria-expanded", String(show));
  }
  if (navigator.standalone) button.hidden = true;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    pending = event;
  });
  button.onclick = async () => {
    if (!pending) return showGuide(guide.hidden);
    const prompt = pending;
    pending = null;
    showGuide(false);
    try { await prompt.prompt(); } catch { showGuide(true); }
  };
  window.addEventListener("appinstalled", () => {
    button.hidden = true;
    showGuide(false);
  });
  if (!("serviceWorker" in navigator)) return;
  status.textContent = "Menyiapkan akses offline…";
  let registration;
  const updateStatus = () => {
    if (registration?.waiting) status.textContent = "Pembaruan tersedia. Pilih Perbarui aplikasi.";
    else status.textContent = "114 surah siap dibaca offline";
  };
  navigator.serviceWorker.register("./sw.js", {updateViaCache:"none"}).then(reg => {
    registration = reg;
    reg.addEventListener("updatefound", () => {
      reg.installing?.addEventListener("statechange", updateStatus);
    });
    const worker = reg.installing;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "redundant" && !reg.active)
        status.textContent = "Akses offline belum siap. Muat ulang saat online.";
    });
    return navigator.serviceWorker.ready;
  }).then(() => {
    updateStatus();
  }).catch(() => {
    status.textContent = "Akses offline tidak tersedia";
  });
})();
