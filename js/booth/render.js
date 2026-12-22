// Draws the design on the canvas in this order: frame, photos with filter, name-and-price band, layers,
// watermark, then the dashed outline of the selected layer (left out of exports).
import { S, ctx, out, geom } from "./state.js";
import { cover, markBox } from "../core/layout.js";
import { loadImage } from "../core/browser.js";

// Rounded rectangle path (ctx.roundRect is missing on older phones).
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
const font = (w, px) => `${w} ${px}px "Baloo 2", system-ui, sans-serif`;
const dateText = () => "Pabiringa, " + new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

// Filter ids come from js/data/frames.js.
function tone(x, w, h) {
  if (S.filter === "asli") return;
  const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i], g = p[i + 1], b = p[i + 2];
    if (S.filter === "bw") {
      r = g = b = (0.299 * r + 0.587 * g + 0.114 * b - 128) * 1.1 + 128;
    } else if (S.filter === "cerah") {
      r = (r - 128) * 1.08 + 140; g = (g - 128) * 1.08 + 140; b = (b - 128) * 1.08 + 140;
      const y = 0.299 * r + 0.587 * g + 0.114 * b;
      r = y + (r - y) * 1.2; g = y + (g - y) * 1.2; b = y + (b - y) * 1.2;
    } else { r = r * 1.07 + 10; g = g * 1.02 + 4; b *= 0.88; }
    p[i] = r; p[i + 1] = g; p[i + 2] = b; // Uint8ClampedArray clamps to 0..255
  }
  x.putImageData(d, 0, 0);
}

// Cropped + filtered photos, rebuilt only when layout, filter, or photos change (not while dragging).
function ensureCache(g) {
  const key = S.rev + S.filter + JSON.stringify(g.rects);
  if (key === S.cacheKey) return;
  S.cacheKey = key;
  S.cache = g.rects.map((r, i) => {
    const p = S.photos[i], c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(r.w)); c.height = Math.max(1, Math.round(r.h));
    const x = c.getContext("2d", { willReadFrequently: true }), k = cover(p.width, p.height, c.width, c.height);
    x.drawImage(p, k.sx, k.sy, k.sw, k.sh, 0, 0, c.width, c.height);
    tone(x, c.width, c.height);
    return c;
  });
}

function caption(g) {
  const lines = [];
  if (S.judul) lines.push([S.judul, 800, 0.36, g.fr.ink]);
  if (S.note) lines.push([S.note, 700, 0.24, g.fr.ink]);
  if (S.date) lines.push([dateText(), 600, 0.18, g.fr.sub]);
  if (!lines.length) return;
  let top, bottom;
  if (g.fr.none) { // no frame: dark band over the photo keeps white text readable
    top = g.H - Math.round(g.U * (g.lineK * 1.15 + 0.4)); bottom = g.H;
    ctx.fillStyle = "rgba(20, 10, 5, .62)";
    ctx.fillRect(0, top, g.W, bottom - top);
  } else {
    const last = g.rects[g.rects.length - 1];
    top = last.y + last.h; bottom = g.H;
  }
  const unit = g.U, maxW = g.W - Math.max(g.pad, 28) * 2;
  const sized = lines.map(([t, w, k, c]) => {
    let px = Math.round(unit * k);
    ctx.font = font(w, px);
    while (px > 14 && ctx.measureText(t).width > maxW) { px -= 2; ctx.font = font(w, px); }
    return { t, w, px, c: g.fr.none ? "#ffffff" : c };
  });
  let y = (top + bottom) / 2 - sized.reduce((s, l) => s + l.px * 1.15, 0) / 2;
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const l of sized) { ctx.font = font(l.w, l.px); ctx.fillStyle = l.c; ctx.fillText(l.t, g.W / 2, y); y += l.px * 1.15; }
}

export const itemH = it => (it.w * it.img.height) / it.img.width;
function drawItem(it) {
  const h = itemH(it);
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate((it.rot * Math.PI) / 180);
  if (it.kind === "sticker") { ctx.shadowColor = "rgba(61, 31, 16, .35)"; ctx.shadowOffsetY = Math.max(4, it.w * 0.03); }
  ctx.drawImage(it.img, -it.w / 2, -h / 2, it.w, h);
  ctx.restore();
}
function outline(it) {
  const h = itemH(it);
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate((it.rot * Math.PI) / 180);
  ctx.lineWidth = 9; ctx.strokeStyle = "#ffffff";
  ctx.strokeRect(-it.w / 2 - 10, -h / 2 - 10, it.w + 20, h + 20);
  ctx.setLineDash([16, 10]); ctx.lineWidth = 5; ctx.strokeStyle = "#1b6472";
  ctx.strokeRect(-it.w / 2 - 10, -h / 2 - 10, it.w + 20, h + 20);
  ctx.restore();
}

// Patterns are built on an 80 px tile and scaled with the output, so a thumbnail looks like the export.
const TILES = {};
function tile(fr) {
  if (TILES[fr.id]) return TILES[fr.id];
  const c = document.createElement("canvas"), x = c.getContext("2d");
  c.width = c.height = 80;
  x.fillStyle = fr.pat[0]; x.fillRect(0, 0, 80, 80); x.fillStyle = fr.pat[1];
  if (fr.dots) [[20, 20], [60, 60]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 11, 0, Math.PI * 2); x.fill(); });
  else { x.fillRect(0, 0, 40, 40); x.fillRect(40, 40, 40, 40); }
  return (TILES[fr.id] = c);
}
export function frameFill(c, fr, W, H) {
  if (fr.pat) { const p = c.createPattern(tile(fr), "repeat"); p.setTransform(new DOMMatrix().scale(W / 1080)); return p; }
  if (!fr.grad) return fr.bg;
  const gr = fr.diag ? c.createLinearGradient(0, 0, W, H) : c.createLinearGradient(0, 0, 0, H);
  fr.grad.forEach((col, i, a) => gr.addColorStop(i / (a.length - 1), col));
  return gr;
}

// White pill behind the logo row keeps its dark text readable on any photo or frame.
function onPill(img) {
  const p = Math.round(img.height * 0.2), c = document.createElement("canvas");
  c.width = img.width + p * 2; c.height = img.height + p * 2;
  const x = c.getContext("2d");
  rr(x, 0, 0, c.width, c.height, c.height / 2); x.fillStyle = "rgba(255, 255, 255, .92)"; x.fill();
  x.drawImage(img, p, p);
  return c;
}
// Every downloaded or shared photo carries the small UGM, DPKM and Butta Bulaeng logo row; it is not a layer.
let mark = null;
export const markReady = loadImage("assets/brand/logo-ugm-dpkm-kkn.png").then(i => { mark = onPill(i); if (S.step === 2) draw(); }, () => {});
function drawMark(g) {
  if (!mark) return;
  const b = markBox(g.W, g.H, mark.width / mark.height);
  ctx.drawImage(mark, b.x, b.y, b.w, b.h);
}

export function draw(clean) {
  const g = geom();
  if (out.width !== g.W || out.height !== g.H) { out.width = g.W; out.height = g.H; }
  ensureCache(g);
  ctx.fillStyle = frameFill(ctx, g.fr, g.W, g.H);
  ctx.fillRect(0, 0, g.W, g.H);
  g.rects.forEach((r, i) => {
    ctx.save();
    if (!g.fr.none) { rr(ctx, r.x, r.y, r.w, r.h, g.strip ? 10 : 18); ctx.clip(); }
    ctx.drawImage(S.cache[i], r.x, r.y, r.w, r.h);
    ctx.restore();
  });
  caption(g);
  S.items.forEach(drawItem);
  drawMark(g);
  if (!clean && S.items[S.sel]) outline(S.items[S.sel]);
}
// Coalesces redraws while dragging or typing into one per frame.
let raf = 0;
export const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
