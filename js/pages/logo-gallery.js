// Logo UMKM page: one card per logo in js/data/umkm-logos.js, or the "still being drawn" note while the list is empty.
import { $, store, KEY, esc } from "../core/browser.js";
import { LOGO_UMKM } from "../data/umkm-logos.js";

export function renderGallery(logos) {
  const list = $("list"), used = store.get(KEY.used);
  list.hidden = !logos.length;
  $("empty").hidden = logos.length > 0;
  list.replaceChildren();
  for (const l of logos) {
    const li = document.createElement("li");
    if (l.id === used) li.className = "on";
    li.innerHTML = `<div class="pic"><img src="${esc(l.file)}" alt="Logo ${esc(l.nama)}" loading="lazy"></div>
      <h3>${esc(l.nama)}</h3><p class="hint">${esc(l.usaha || "")}</p>
      <div class="row"><a class="btn primary" href="booth.html?logo=${encodeURIComponent(l.id)}#ambil">Pasang di foto</a>
      <a class="btn" href="${esc(l.file)}" download>Unduh</a></div>`;
    li.querySelector(".btn.primary").addEventListener("click", () => store.set(KEY.used, l.id));
    li.querySelector("img").onerror = e => e.target.replaceWith(Object.assign(document.createElement("p"),
      { className: "hint", textContent: "File logo belum ada di folder assets/umkm-logos." }));
    list.append(li);
  }
}

renderGallery(LOGO_UMKM);
