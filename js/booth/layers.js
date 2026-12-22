// Layers on the photo (text, stickers, UMKM logo): add, select, move, resize, rotate, copy and delete,
// by pointer, keyboard or the controls in the selection box.
import { S, out, geom } from "./state.js";
import { $, store, KEY } from "../core/browser.js";
import { draw, redraw, itemH } from "./render.js";
import { textItem } from "./text-render.js";
import { syncText } from "./tabs/text.js";

// Returns the index after cleanup: an emptied text layer is dropped once the user moves on.
export function select(i) {
  const prev = S.items[S.sel];
  if (prev && prev !== S.items[i] && prev.kind === "text" && !prev.text.trim()) { S.items.splice(S.sel, 1); if (i > S.sel) i--; }
  S.sel = i;
  const it = S.items[i];
  $("selBox").hidden = !it;
  $("txtCtl").hidden = !it || it.kind !== "text";
  $("dup").hidden = !it || it.kind === "logo";
  if (it) {
    $("selName").textContent = "Terpilih: " + it.name;
    $("size").value = Math.round((it.w / geom().W) * 100);
    $("rot").value = it.rot;
    if (it.kind === "text") syncText(it);
  }
  return i;
}

export function addText(p) {
  const g = geom(), t = textItem(p);
  t.w = Math.min(g.W * 0.84, t.img.width * 0.5 * (g.W / 1080));
  t.x = g.W / 2; t.y = g.H * 0.4;
  S.items.push(t);
  select(S.items.length - 1);
  draw();
  if (p.edit) { $("txt").focus(); $("txt").select(); }
}

// Logo UMKM sits top-left, stickers land in the middle.
export function addItem(img, name, kind) {
  const g = geom(), w = g.W * (kind === "logo" ? 0.22 : 0.26), h = (w * img.height) / img.width;
  const top = Math.max(g.pad, 20) + 16;
  S.items.push({
    img, name, kind, w,
    rot: kind === "sticker" ? Math.round(Math.random() * 16 - 8) : 0, // stickers land a little crooked on purpose
    x: kind === "logo" ? top + w / 2 : g.W / 2,
    y: kind === "sticker" ? g.H / 2 : top + h / 2,
  });
  select(S.items.length - 1);
  draw();
}

export function removeSelected() {
  const it = S.items[S.sel];
  if (!it) return;
  S.items.splice(S.sel, 1);
  S.sel = -1;
  if (it.kind === "logo") { $("logoSel").value = ""; store.set(KEY.used, ""); }
  select(-1);
  draw();
}

// Topmost layer under canvas point x, y (10 px margin), with the layer's rotation undone first.
function hit(x, y) {
  for (let i = S.items.length - 1; i >= 0; i--) {
    const it = S.items[i], a = (-it.rot * Math.PI) / 180, dx = x - it.x, dy = y - it.y;
    const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(lx) <= it.w / 2 + 10 && Math.abs(ly) <= itemH(it) / 2 + 10) return i;
  }
  return -1;
}
// Pointer position in canvas pixels; the canvas is shown scaled down.
function pt(e) {
  const r = out.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * out.width) / r.width, y: ((e.clientY - r.top) * out.height) / r.height };
}

export function initLayers() {
  let drag = null;
  out.addEventListener("pointerdown", e => {
    const p = pt(e), i = select(hit(p.x, p.y));
    if (i >= 0) {
      drag = { id: e.pointerId, dx: p.x - S.items[i].x, dy: p.y - S.items[i].y };
      try { out.setPointerCapture(e.pointerId); } catch { /* pointer already gone; the drag still works without capture */ }
    }
    draw();
  });
  out.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const it = S.items[S.sel], p = pt(e);
    it.x = Math.min(out.width, Math.max(0, p.x - drag.dx));
    it.y = Math.min(out.height, Math.max(0, p.y - drag.dy));
    redraw();
  });
  const endDrag = () => { drag = null; };
  out.addEventListener("pointerup", endDrag);
  out.addEventListener("pointercancel", endDrag);
  out.addEventListener("keydown", e => {
    const it = S.items[S.sel];
    if (!it) { if (e.key === "Enter" && S.items.length) { select(0); draw(); } return; }
    if (e.key === "Enter" && it.kind === "text") { e.preventDefault(); $("txt").focus(); return; }
    const d = e.shiftKey ? 60 : 15;
    const mv = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (mv) { e.preventDefault(); it.x += mv[0]; it.y += mv[1]; draw(); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeSelected(); }
  });
  out.addEventListener("dblclick", () => { const t = S.items[S.sel]; if (t && t.kind === "text") { $("txt").focus(); $("txt").select(); } });

  $("size").oninput = e => { const it = S.items[S.sel]; if (it) { it.w = (geom().W * e.target.value) / 100; redraw(); } };
  $("rot").oninput = e => { const it = S.items[S.sel]; if (it) { it.rot = +e.target.value; redraw(); } };
  $("del").onclick = removeSelected;
  $("next").onclick = () => { if (S.items.length) { select((S.sel + 1) % S.items.length); draw(); } };
  $("dup").onclick = () => {
    const it = S.items[S.sel];
    if (it) { S.items.push({ ...it, x: it.x + 40, y: it.y + 40 }); select(S.items.length - 1); draw(); }
  };
}
