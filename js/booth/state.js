// Editor state shared by every booth module, the canvas, the status line and the layout of the current design.
import { FORMATS, slots } from "../core/layout.js";
import { $, store, KEY } from "../core/browser.js";
import { FRAMES } from "../data/frames.js";

const q = new URLSearchParams(location.search);

// step: 1 = take or pick photos, 2 = decorate. rev changes with every new photo so render.js rebuilds its photo cache.
export const S = {
  step: 1, mode: "ambil", format: FORMATS[q.get("f")] ? q.get("f") : "square", photos: [null], rev: 0,
  frame: "putih", framePicked: false, filter: "asli", judul: "", note: "", date: false,
  items: [], sel: -1, facing: "environment", stream: null, busy: false, cache: [], cacheKey: "",
  wantLogo: q.get("logo") || store.get(KEY.used), logoFromUrl: !!q.get("logo"),
};

export const video = $("video"), out = $("out"), ctx = out.getContext("2d"), drop = $("drop");

let sayTimer = 0;
// Status line over the photo. In step 2 a success message clears itself after 5 s; errors stay.
export function say(msg, err) {
  const s = $("status");
  clearTimeout(sayTimer);
  s.hidden = !msg; s.textContent = msg || ""; s.classList.toggle("err", !!err);
  if (msg && !err && S.step === 2) sayTimer = setTimeout(() => say(""), 5000);
}

export const frame = () => FRAMES.find(f => f.id === S.frame) || FRAMES[0];

// Layout of the current design. Capture preview and export both use this.
export function geom() {
  const f = FORMATS[S.format], fr = frame(), strip = S.format === "strip";
  const lineK = (S.judul ? 0.36 : 0) + (S.note ? 0.24 : 0) + (S.date ? 0.18 : 0);
  const U = Math.round(strip ? 170 : f.w * 0.16); // type unit: line heights are fractions of it
  const pad = fr.none ? 0 : strip ? 36 : Math.round(f.w * 0.045);
  const band = fr.none || !lineK ? 0 : Math.round(U * (lineK * 1.15 + 0.4));
  return { W: f.w, H: f.h, pad, band, U, lineK, fr, strip, rects: slots(S.format, pad, band) };
}
