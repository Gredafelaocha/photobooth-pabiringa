// Logo tab: the UMKM logo layer, picked from js/data/umkm-logos.js or uploaded and remembered in this browser.
import { S, say } from "../state.js";
import { $, store, KEY, loadImage, decodeFile } from "../../core/browser.js";
import { LOGO_UMKM } from "../../data/umkm-logos.js";
import { addItem, select } from "../layers.js";
import { draw } from "../render.js";

export function logoOptions() {
  const sel = $("logoSel");
  sel.replaceChildren(new Option("Tanpa logo", ""));
  if (store.get(KEY.own)) sel.append(new Option("Logo saya (tersimpan di perangkat ini)", "own"));
  LOGO_UMKM.forEach(l => sel.append(new Option(l.nama, l.id)));
  if (!LOGO_UMKM.length) { const o = new Option("Logo UMKM dari tim: sedang didesain", "soon"); o.disabled = true; sel.append(o); }
}

export async function useLogo(id, quiet) {
  S.items = S.items.filter(i => i.kind !== "logo");
  select(-1);
  const umkm = LOGO_UMKM.find(l => l.id === id);
  const src = id === "own" ? store.get(KEY.own) : umkm && umkm.file;
  const name = id === "own" ? "Logo saya" : umkm && umkm.nama;
  $("logoSel").value = src ? id : "";
  store.set(KEY.used, src ? id : "");
  if (!src) { if (id && !quiet) say("Logo itu tidak ada di daftar Logo UMKM.", true); return draw(); }
  try { addItem(await loadImage(src), name, "logo"); }
  catch {
    $("logoSel").value = ""; store.set(KEY.used, "");
    if (!quiet) say("File logo gagal dimuat. Cek nama file di js/data/umkm-logos.js.", true);
    draw();
  }
}

export function initLogoTab() {
  $("logoSel").onchange = e => useLogo(e.target.value);
  $("logoPick").onclick = () => $("logoFile").click();
  $("logoFile").onchange = async e => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f || !f.type.startsWith("image/")) return say("Pilih file gambar PNG, WEBP, SVG, atau JPG.", true);
    try {
      const c = await decodeFile(f, 800);
      if (store.set(KEY.own, c.toDataURL("image/png"))) {
        logoOptions();
        await useLogo("own");
        say("Logo dipasang dan disimpan di perangkat ini untuk foto berikutnya.");
      } else {
        S.items = S.items.filter(i => i.kind !== "logo");
        addItem(c, "Logo saya", "logo");
        say("Logo dipasang. Browser ini tidak mengizinkan penyimpanan, jadi upload lagi untuk foto berikutnya.");
      }
    } catch { say("Logo tidak bisa dibaca. Simpan ulang sebagai PNG, lalu coba lagi.", true); }
  };
}
