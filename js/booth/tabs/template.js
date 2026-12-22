// Template tab: one-tap designs from js/data/templates.js.
import { S, say, geom } from "../state.js";
import { $ } from "../../core/browser.js";
import { TEMPLATES } from "../../data/templates.js";
import { PRESETS } from "../../data/text-styles.js";
import { FRAMES } from "../../data/frames.js";
import { textItem } from "../text-render.js";
import { draw, frameFill, rr } from "../render.js";
import { select } from "../layers.js";
import { bitmap, stickerSrc, STICKER_NAME } from "./sticker.js";
import { syncFrameTab } from "./frame.js";

const preset = text => PRESETS.find(p => p.text === text);

// x and width scale with the canvas; y maps onto the photo area (top..top+height), so the
// name-and-price band below the photo stays clear.
async function makeItems(t, W, top, height) {
  return Promise.all(t.items.map(async ([type, ref, x, y, w, rot]) => {
    const it = type === "t" ? textItem(preset(ref))
      : { kind: "sticker", name: STICKER_NAME[ref], img: await bitmap(stickerSrc(ref)) };
    return Object.assign(it, { x: x * W, y: top + y * height, w: w * W, rot });
  }));
}

async function useTemplate(t) {
  const keep = S.items.filter(i => i.kind === "logo");
  if (S.items.length > keep.length && !confirm("Ganti teks dan stiker yang sudah ada dengan template ini?")) return;
  try {
    const g = geom(), a = g.rects[0], b = g.rects[g.rects.length - 1];
    S.items = [...keep, ...(await makeItems(t, g.W, a.y, b.y + b.h - a.y))];
    S.frame = t.frame; S.framePicked = true;
    select(-1); syncFrameTab(); draw();
    say("Template dipasang. Ketuk tulisan di foto untuk menggantinya.");
  } catch { say("Template gagal dimuat. Muat ulang halaman.", true); }
}

// Thumbnails use a plain placeholder photo, so the card shows the layout rather than the user's picture.
async function templateThumb(t, size = 240) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), fr = FRAMES.find(f => f.id === t.frame);
  c.width = c.height = size;
  x.fillStyle = frameFill(x, fr, size, size); x.fillRect(0, 0, size, size);
  const pad = Math.round(size * 0.045);
  rr(x, pad, pad, size - pad * 2, size - pad * 2, size * 0.03);
  const ph = x.createLinearGradient(0, pad, 0, size - pad);
  ph.addColorStop(0, "#d7e3ec"); ph.addColorStop(1, "#b8c8d4");
  x.fillStyle = ph; x.fill();
  for (const it of await makeItems(t, size, 0, size)) {
    const h = (it.w * it.img.height) / it.img.width;
    x.save(); x.translate(it.x, it.y); x.rotate((it.rot * Math.PI) / 180);
    x.drawImage(it.img, -it.w / 2, -h / 2, it.w, h);
    x.restore();
  }
  return c;
}

// Called by main.js once the fonts have loaded, because the thumbnails contain rendered text.
export function buildTemplates() {
  $("templates").replaceChildren(...TEMPLATES.map(t => {
    const b = document.createElement("button"), im = new Image(), n = document.createElement("span");
    b.type = "button"; n.textContent = t.name; im.alt = "";
    templateThumb(t).then(c => { im.src = c.toDataURL(); }, () => {});
    b.append(im, n);
    b.onclick = () => useTemplate(t);
    return b;
  }));
}
