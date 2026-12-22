// Output sizes and layout math: photo crop, photo slots, watermark box.
// No DOM here, so tests/core.test.js can run it under Node.
export const FORMATS = {
  square: { w: 1080, h: 1080, label: "Persegi 1:1", use: "Untuk katalog WhatsApp Business, Google Maps, dan marketplace." },
  portrait: { w: 1080, h: 1350, label: "Potret 4:5", use: "Untuk feed Instagram dan Facebook." },
  story: { w: 1080, h: 1920, label: "Story 9:16", use: "Untuk status WhatsApp dan story Instagram." },
  strip: { w: 600, h: 1800, label: "Strip 3 foto", use: "Tiga foto berjejer, gaya photobooth untuk kenangan wisata." },
};

// Source rect that fills (crops) a dw x dh box from a sw x sh image.
export function cover(sw, sh, dw, dh) {
  const s = Math.max(dw / sw, dh / sh);
  const w = dw / s, h = dh / s;
  return { sx: (sw - w) / 2, sy: (sh - h) / 2, sw: w, sh: h };
}

// Photo boxes inside the frame; the bottom band (captionH) is kept for text.
export function slots(format, pad, captionH) {
  const f = FORMATS[format];
  if (format !== "strip") return [{ x: pad, y: pad, w: f.w - pad * 2, h: f.h - pad * 2 - captionH }];
  const gap = pad / 2, h = (f.h - pad * 2 - captionH - gap * 2) / 3;
  return [0, 1, 2].map(i => ({ x: pad, y: pad + i * (h + gap), w: f.w - pad * 2, h }));
}

// Watermark box: a small logo row in the top-right corner (the UMKM logo holds top-left), sized from the photo width.
export function markBox(W, H, aspect) {
  const h = Math.round(Math.max(30, W * 0.04)), m = Math.round(W * 0.018), w = Math.round(h * aspect);
  return { x: W - w - m, y: m, w, h, m };
}
