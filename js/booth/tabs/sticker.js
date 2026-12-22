// Stiker tab: buttons from js/data/stickers.js, plus the sticker bitmaps that layers and templates draw.
import { $, loadImage } from "../../core/browser.js";
import { say } from "../state.js";
import { STICKERS } from "../../data/stickers.js";
import { addItem } from "../layers.js";

export const stickerSrc = file => `assets/stickers/${file}.svg`;
export const STICKER_NAME = Object.fromEntries(STICKERS.flatMap(([, list]) => list.map(([n, f]) => [f, n])));

// SVG stickers are rasterised once at 900 px so they stay sharp when enlarged and export reliably.
const BMP = {};
export function bitmap(src, max = 900) {
  return (BMP[src] ||= loadImage(src).then(img => {
    const s = max / Math.max(img.width, img.height), c = document.createElement("canvas");
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c;
  }).catch(e => { delete BMP[src]; throw e; }));
}

export function initStickerTab() {
  STICKERS.forEach(([group, list]) => {
    const h = document.createElement("p"), row = document.createElement("div");
    h.className = "hint"; h.textContent = group; row.className = "stickers";
    list.forEach(([name, file]) => {
      const src = stickerSrc(file), b = document.createElement("button"), im = new Image();
      b.type = "button"; b.title = name; b.setAttribute("aria-label", "Tambah stiker " + name);
      im.src = src; im.alt = "";
      b.append(im);
      b.onclick = async () => {
        try { addItem(await bitmap(src), name, "sticker"); } catch { say("Stiker gagal dimuat. Muat ulang halaman.", true); }
      };
      row.append(b);
    });
    $("stickers").append(h, row);
  });
}
