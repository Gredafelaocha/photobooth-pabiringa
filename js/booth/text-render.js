// Text layers are drawn into their own bitmap, so the canvas moves, scales and rotates them like stickers.
import { FONTS } from "../data/text-styles.js";
import { DARK, inkOn, mix } from "../core/color.js";
import { rr } from "./render.js";

export const fontCss = (id, px) => `${FONTS[id][2]} ${px}px "${FONTS[id][1]}", system-ui, sans-serif`;

// Canvas silently draws a fallback while a web font is still loading; main.js re-renders text once this settles.
export const fontsReady = document.fonts
  ? Promise.allSettled(Object.keys(FONTS).map(id => document.fonts.load(fontCss(id, 40), "AaBb")))
  : Promise.resolve();

// Star-burst path for the "ledakan" effect.
function burst(c, cx, cy, rx, ry, n = 14) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2, k = i % 2 ? 0.8 : 1;
    c.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
  }
  c.closePath();
}

// Effect ids come from js/data/text-styles.js.
export function renderText(t) {
  const px = 150, lh = px * 1.15, lines = (t.text.trim() ? t.text : " ").split("\n");
  const c = document.createElement("canvas");
  let x = c.getContext("2d");
  x.font = fontCss(t.font, px); x.textBaseline = "middle";
  const ms = lines.map(l => x.measureText(l));
  const tw = Math.max(px * 0.4, ...ms.map(m => Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight)));
  const asc = Math.max(px * 0.35, ...ms.map(m => m.actualBoundingBoxAscent));
  const desc = Math.max(px * 0.2, ...ms.map(m => m.actualBoundingBoxDescent));
  const th = asc + desc + lh * (lines.length - 1), pad = px * (t.fx === "krom" || t.fx === "bayangan" ? 0.24 : 0.14);
  const rx = (tw * 0.72 + px * 0.15) / 0.8, ry = (th * 0.72 + px * 0.2) / 0.8; // burst: text box fits its inner ring
  let W = tw + pad * 2, H = th + pad * 2;
  if (t.fx === "pita") { W = tw + px * 0.9; H = th + px * 0.5; }
  if (t.fx === "ledakan") { W = rx * 2 + px * 0.16; H = ry * 2 + px * 0.16; }
  c.width = Math.ceil(W); c.height = Math.ceil(H);
  x = c.getContext("2d"); // resizing reset the context state
  const cx = c.width / 2, cy = c.height / 2, badge = t.fx === "pita" || t.fx === "ledakan";
  x.lineJoin = "round";
  if (badge) {
    if (t.fx === "pita") rr(x, px * 0.05, px * 0.05, c.width - px * 0.1, c.height - px * 0.1, Math.min((c.height - px * 0.1) / 2, px * 0.6));
    else burst(x, cx, cy, rx, ry);
    x.lineWidth = px * 0.1; x.strokeStyle = "#ffffff"; x.stroke();
    x.fillStyle = t.color; x.fill();
  }
  x.font = fontCss(t.font, px); x.textAlign = "center"; x.textBaseline = "middle";
  if (t.fx === "bayangan") { x.shadowColor = "rgba(20, 10, 40, .55)"; x.shadowBlur = px * 0.12; x.shadowOffsetY = px * 0.06; }
  const top = (c.height - th) / 2 + asc;
  lines.forEach((l, i) => {
    const y = top + i * lh;
    if (t.fx === "garis") { x.lineWidth = px * 0.16; x.strokeStyle = inkOn(t.color); x.strokeText(l, cx, y); }
    if (t.fx === "krom") {
      x.lineWidth = px * 0.34; x.strokeStyle = "#ffffff"; x.strokeText(l, cx, y);
      x.lineWidth = px * 0.14; x.strokeStyle = DARK; x.strokeText(l, cx, y);
      const g = x.createLinearGradient(0, y - asc, 0, y + desc);
      [[0, "#ffffff"], [0.45, mix(t.color, "#ffffff", 0.55)], [0.5, mix(t.color, DARK, 0.35)], [0.75, t.color], [1, "#ffffff"]]
        .forEach(([o, col]) => g.addColorStop(o, col));
      x.fillStyle = g;
    } else x.fillStyle = badge ? inkOn(t.color) : t.color;
    x.fillText(l, cx, y);
  });
  return c;
}

// Re-render after an edit but keep the size the user set.
export function retext(t) { const k = t.w / t.img.width; t.img = renderText(t); t.w = t.img.width * k; }

export function textItem(p) {
  const t = { kind: "text", name: "Teks", text: p.text, font: p.font, color: p.color, fx: p.fx, rot: 0 };
  t.img = renderText(t);
  return t;
}
