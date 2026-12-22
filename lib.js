// Shared helpers. The pure ones (FORMATS, cover, slots) are also tested by test.js under Node.
(function (g) {
  const FORMATS = {
    square: { w: 1080, h: 1080, label: "Persegi 1:1", use: "Untuk katalog WhatsApp Business, Google Maps, dan marketplace." },
    portrait: { w: 1080, h: 1350, label: "Potret 4:5", use: "Untuk feed Instagram dan Facebook." },
    story: { w: 1080, h: 1920, label: "Story 9:16", use: "Untuk status WhatsApp dan story Instagram." },
    strip: { w: 600, h: 1800, label: "Strip 3 foto", use: "Tiga foto berjejer, gaya photobooth untuk kenangan wisata." },
  };

  // Source rect that fills (crops) a dw x dh box from a sw x sh image.
  function cover(sw, sh, dw, dh) {
    const s = Math.max(dw / sw, dh / sh);
    const w = dw / s, h = dh / s;
    return { sx: (sw - w) / 2, sy: (sh - h) / 2, sw: w, sh: h };
  }

  // Photo boxes inside the frame; the bottom band (captionH) is kept for text.
  function slots(format, pad, captionH) {
    const f = FORMATS[format];
    if (format !== "strip") return [{ x: pad, y: pad, w: f.w - pad * 2, h: f.h - pad * 2 - captionH }];
    const gap = pad / 2, h = (f.h - pad * 2 - captionH - gap * 2) / 3;
    return [0, 1, 2].map(i => ({ x: pad, y: pad + i * (h + gap), w: f.w - pad * 2, h }));
  }

  // localStorage can throw (private mode, full quota); the app keeps working without it.
  const store = {
    get(k) { try { return localStorage.getItem(k) || ""; } catch { return ""; } },
    set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch { return false; } },
  };
  const KEY = { used: "pp.logoDipakai", own: "pp.logoSendiri" };

  function loadImage(src) {
    return new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
  }

  // Decode a picked file and scale it down so phones don't run out of memory.
  async function decodeFile(file, max) {
    let img, url;
    try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch { url = URL.createObjectURL(file); img = await loadImage(url); }
    finally { if (url) URL.revokeObjectURL(url); }
    const s = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    if (img.close) img.close();
    return c;
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Text colour with the higher contrast on a badge colour (WCAG luminance; white and DARK tie at 0.207).
  const DARK = "#22183c";
  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const inkOn = hex => (lum(hex) > 0.207 ? DARK : "#ffffff");

  // Watermark box: a small logo row tucked into the top-right corner (the UMKM logo holds top-left), sized from the photo width.
  function markBox(W, H, aspect) {
    const h = Math.round(Math.max(30, W * 0.04)), m = Math.round(W * 0.018), w = Math.round(h * aspect);
    return { x: W - w - m, y: m, w, h, m };
  }

  const api = { FORMATS, cover, slots, store, KEY, loadImage, decodeFile, esc, DARK, inkOn, markBox };
  if (typeof module !== "undefined") module.exports = api; else g.BoothLib = api;
})(this);
