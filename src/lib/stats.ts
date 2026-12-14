// Skrip "pihak ketiga" untuk demo A03. Aslinya dari CDN, di sini dilayani dari domain sendiri
// supaya bisa diubah di lab untuk mensimulasikan pustaka yang disusupi.
(function () {
    var el = document.createElement("p");
    el.setAttribute("data-third-party", "stats.js v1.0.0");
    el.textContent = "Statistik pengunjung oleh stats.js (pihak ketiga) v1.0.0";
    el.style.cssText = "text-align:center;font-size:12px;opacity:.6;padding:12px;margin:0";
    document.body.appendChild(el);
})();