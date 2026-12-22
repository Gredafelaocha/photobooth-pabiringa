// Photobooth: take or upload photos, decorate on a canvas, export JPG.
(() => {
  "use strict";
  const { FORMATS, cover, slots, store, KEY, loadImage, decodeFile, DARK, inkOn, markBox } = BoothLib;
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);

  // pat = two-colour tile (checks or dots); css is the same pattern for the little swatch.
  const FRAMES = [
    { id: "putih", name: "Putih", bg: "#ffffff", ink: "#3d1f10", sub: "#6b4a36" },
    { id: "pasir", name: "Pasir", bg: "#fff4e0", ink: "#3d1f10", sub: "#6b4a36" },
    { id: "langit", name: "Langit", grad: ["#4fb8f0", "#bfeaff", "#f4fcff"], ink: "#0b3a57", sub: "#245a78" },
    { id: "holo", name: "Holo", grad: ["#ffc8ec", "#d9c8ff", "#c8ecff", "#cfffe8"], diag: true, ink: "#3b1d5e", sub: "#5a3d7a" },
    { id: "ceri", name: "Ceri", grad: ["#ffc2df", "#ffe6f2"], ink: "#5a1f3d", sub: "#7a3a5a" },
    { id: "mint", name: "Mint", grad: ["#b9f6dd", "#effff8"], ink: "#0f4a3a", sub: "#2f6b58" },
    { id: "senja", name: "Senja", grad: ["#ffb36b", "#ff7aa8", "#7c5cf0"], ink: "#ffffff", sub: "#f4ecff" },
    { id: "kotak", name: "Kotak Y2K", pat: ["#ffffff", "#e6d9ff"], ink: "#2d1f55", sub: "#4a3a78",
      css: "repeating-conic-gradient(#e6d9ff 0 25%, #fff 0 50%) 0 0 / 8px 8px" },
    { id: "titik", name: "Polkadot", pat: ["#fff0f7", "#ffc2df"], dots: true, ink: "#5a1f3d", sub: "#7a3a5a",
      css: "radial-gradient(circle, #ffc2df 32%, #fff0f7 34%) 0 0 / 7px 7px" },
    { id: "laut", name: "Laut", bg: "#1b6472", ink: "#ffffff", sub: "#d8eef0" },
    { id: "matahari", name: "Matahari", bg: "#f6ad2e", ink: "#3d1f10", sub: "#4d2a14" },
    { id: "polos", name: "Tanpa bingkai", bg: "#000000", ink: "#ffffff", sub: "#ffffff", none: true },
  ];
  const FILTERS = [["asli", "Asli"], ["cerah", "Cerah"], ["hangat", "Hangat"], ["bw", "Hitam putih"]];
  // Files live in assets/stiker/<file>.svg (plain SVG, editable in Figma or Inkscape).
  const STICKERS = [
    ["Y2K dan Aero", [["Kilau", "kilau"], ["Gelembung", "gelembung"], ["Hati", "hati"], ["Bintang", "bintang"],
      ["Awan", "awan"], ["Bunga", "bunga"], ["Kupu-kupu", "kupu-kupu"], ["Senyum", "senyum"], ["Pelangi", "pelangi"],
      ["Ceri", "ceri"], ["Kamera", "kamera"]]],
    ["Pantai", [["Matahari", "matahari"], ["Ombak", "ombak"], ["Pulau", "pulau"], ["Perahu", "perahu"],
      ["Payung pantai", "payung-pantai"], ["Kacamata", "kacamata"], ["Ikan", "ikan"], ["Kerang", "kerang"],
      ["Bintang laut", "bintang-laut"], ["Es kelapa", "es-kelapa"]]],
    ["Produk lokal", [["Garam", "garam"], ["Rumput laut", "rumput-laut"], ["Gula merah", "gula-merah"],
      ["Pohon lontar", "pohon-lontar"], ["Bakul", "bakul"], ["Jagung", "jagung"], ["Mangkuk", "mangkuk"], ["Es teh", "es-teh"]]],
    ["Promo", [["Label harga", "label-harga"], ["Panah", "panah"], ["Chat", "chat"], ["Tas belanja", "tas-belanja"],
      ["Mahkota", "mahkota"], ["Hadiah", "hadiah"]]],
  ];
  const STICKER_NAME = Object.fromEntries(STICKERS.flatMap(([, list]) => list.map(([n, f]) => [f, n])));
  // Text layers: Canva-style, trimmed to the fonts, colours and effects a shop or tourist spot needs.
  const FONTS = {
    bulat: ["Bulat", "Baloo 2", 800], rapi: ["Rapi", "Plus Jakarta Sans", 800], gembul: ["Gembul", "Bagel Fat One", 400],
    pantai: ["Pantai", "Pacifico", 400], tangan: ["Tulisan tangan", "Caveat", 700],
  };
  const fontCss = (id, px) => `${FONTS[id][2]} ${px}px "${FONTS[id][1]}", system-ui, sans-serif`;
  const COLORS = [["Putih", "#ffffff"], ["Ungu gelap", DARK], ["Pink", "#ff4fa3"], ["Kuning", "#ffd23f"], ["Hijau muda", "#a6e22e"],
    ["Biru langit", "#22b8f0"], ["Laut", "#1b6472"], ["Lila", "#9b7bff"], ["Oranye", "#ff6b3d"]];
  const FX = [["polos", "Polos"], ["garis", "Garis tepi"], ["bayangan", "Bayangan"], ["pita", "Pita"], ["ledakan", "Ledakan"], ["krom", "Krom Y2K"]];
  const BLANK = { text: "Tulis di sini", font: "bulat", color: "#ffffff", fx: "garis", edit: true };
  const PRESETS = [
    { text: "PROMO", font: "gembul", color: "#ff4fa3", fx: "garis" },
    { text: "BARU!", font: "gembul", color: "#ffd23f", fx: "ledakan" },
    { text: "DISKON", font: "gembul", color: "#ff4fa3", fx: "ledakan" },
    { text: "Rp00.000", font: "rapi", color: "#1b6472", fx: "pita", edit: true },
    { text: "Best seller", font: "gembul", color: "#ffd23f", fx: "garis" },
    { text: "Pre-order", font: "rapi", color: "#9b7bff", fx: "pita" },
    { text: "Stok terbatas", font: "rapi", color: "#ff6b3d", fx: "pita" },
    { text: "Pesan sekarang", font: "bulat", color: "#22b8f0", fx: "pita" },
    { text: "Siap kirim", font: "rapi", color: "#a6e22e", fx: "pita" },
    { text: "Buka setiap hari", font: "bulat", color: "#ffffff", fx: "pita" },
    { text: "Asli Pabiringa", font: "bulat", color: "#ff7ac8", fx: "pita" },
    { text: "Oleh-oleh khas Jeneponto", font: "bulat", color: "#ffd23f", fx: "garis" },
    { text: "Dijamin enak", font: "tangan", color: "#ffffff", fx: "bayangan" },
    { text: "Halo dari Pabiringa!", font: "pantai", color: "#ffffff", fx: "garis" },
    { text: "Liburan di Tamarunang", font: "pantai", color: "#ffffff", fx: "bayangan" },
    { text: "Jeneponto", font: "gembul", color: "#22b8f0", fx: "krom" },
  ];
  const preset = text => PRESETS.find(p => p.text === text);
  // One-tap designs. Item: [t(ext preset) | s(ticker file), ref, x, y, width, rotation]; x, y, width are
  // fractions of the photo so a template fits every format. The top-left corner stays free for the logo.
  const TEMPLATES = [
    { name: "Promo", frame: "ceri", items: [["t", "PROMO", .7, .14, .44, 8], ["t", "DISKON", .2, .8, .28, -10],
      ["t", "Rp00.000", .72, .85, .38, -4], ["s", "kilau", .9, .33, .12, 0]] },
    { name: "Produk baru", frame: "langit", items: [["t", "BARU!", .8, .17, .3, 12], ["t", "Pesan sekarang", .5, .88, .52, 0],
      ["s", "bintang", .12, .7, .14, -10], ["s", "gelembung", .88, .6, .16, 0]] },
    { name: "Best seller", frame: "matahari", items: [["t", "Best seller", .64, .12, .56, -3], ["s", "mahkota", .86, .28, .18, 14],
      ["t", "Rp00.000", .74, .86, .36, -4], ["s", "kilau", .13, .8, .12, 0]] },
    { name: "Oleh-oleh", frame: "pasir", items: [["t", "Asli Pabiringa", .74, .13, .42, 6],
      ["t", "Oleh-oleh khas Jeneponto", .5, .88, .84, 0], ["s", "gula-merah", .14, .7, .2, -6], ["s", "pohon-lontar", .88, .62, .18, 4]] },
    { name: "Kenangan pantai", frame: "senja", items: [["t", "Halo dari Pabiringa!", .47, .1, .66, -4],
      ["t", "Liburan di Tamarunang", .5, .9, .7, 0], ["s", "matahari", .86, .27, .2, 0], ["s", "kerang", .12, .74, .14, -12],
      ["s", "ikan", .86, .74, .18, 8]] },
    { name: "Pre-order", frame: "kotak", items: [["t", "Pre-order", .66, .12, .5, -3], ["t", "Pesan sekarang", .5, .88, .52, 0],
      ["s", "chat", .86, .32, .18, 8], ["s", "panah", .16, .62, .2, -10]] },
  ];

  const S = {
    mode: "ambil", format: FORMATS[q.get("f")] ? q.get("f") : "square", photos: [null], rev: 0,
    frame: "putih", framePicked: false, filter: "asli", judul: "", note: "", date: false,
    items: [], sel: -1, facing: "environment", stream: null, busy: false, cache: [], cacheKey: "",
    wantLogo: q.get("logo") || store.get(KEY.used), logoFromUrl: !!q.get("logo"),
  };
  const video = $("video"), out = $("out"), ctx = out.getContext("2d");
  let step = 1;
  // Canvas text needs the web fonts loaded; once they are, anything drawn with a fallback is redrawn.
  const fontsReady = document.fonts
    ? Promise.allSettled(Object.keys(FONTS).map(id => document.fonts.load(fontCss(id, 40), "AaBb")))
    : Promise.resolve();

  let sayTimer = 0;
  function say(msg, err) {
    const s = $("status");
    clearTimeout(sayTimer);
    s.hidden = !msg; s.textContent = msg || ""; s.classList.toggle("err", !!err);
    if (msg && !err && step === 2) sayTimer = setTimeout(() => say(""), 5000);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const frame = () => FRAMES.find(f => f.id === S.frame) || FRAMES[0];

  // Layout of the current design. Capture preview and export both use this.
  function geom() {
    const f = FORMATS[S.format], fr = frame(), strip = S.format === "strip";
    const lineK = (S.judul ? 0.36 : 0) + (S.note ? 0.24 : 0) + (S.date ? 0.18 : 0);
    const U = Math.round(strip ? 170 : f.w * 0.16); // type unit: line heights are fractions of it
    const pad = fr.none ? 0 : strip ? 36 : Math.round(f.w * 0.045);
    const band = fr.none || !lineK ? 0 : Math.round(U * (lineK * 1.15 + 0.4));
    return { W: f.w, H: f.h, pad, band, U, lineK, fr, strip, rects: slots(S.format, pad, band) };
  }

  /* ---------- step 1: format, camera, upload ---------- */

  function chips(boxId, name, list, current, onPick) {
    const box = $(boxId);
    box.replaceChildren();
    for (const [value, label, color] of list) {
      const l = document.createElement("label"), i = document.createElement("input");
      i.type = "radio"; i.name = name; i.value = value; i.checked = value === current;
      i.onchange = () => onPick(value);
      l.append(i);
      if (color) { const s = document.createElement("span"); s.className = "swatch"; s.style.background = color; l.append(s); }
      l.append(label);
      box.append(l);
    }
  }

  function setFormat(f) {
    const a = FORMATS[S.format], b = FORMATS[f];
    S.items.forEach(it => { it.x *= b.w / a.w; it.y *= b.h / a.h; it.w *= b.w / a.w; }); // keep stickers in place
    S.format = f;
    const n = f === "strip" ? 3 : 1;
    S.photos = Array.from({ length: n }, (_, i) => S.photos[i] || null);
    S.rev++;
    if (!S.framePicked) S.frame = f === "strip" ? "holo" : "putih";
    S.date = f === "strip";
    S.facing = f === "strip" ? "user" : "environment"; // selfie strip vs product photo
    $("fmtHint").textContent = FORMATS[f].use;
    previewShape();
    renderThumbs();
  }

  // The live preview shows exactly the crop that will be captured.
  function previewShape() {
    const r = geom().rects[0], ratio = r.w / r.h;
    video.style.aspectRatio = `${r.w} / ${r.h}`;
    video.style.width = `min(100%, ${(70 * ratio).toFixed(2)}vh)`;
  }

  async function startCam() {
    stopCam();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
      return say("Kamera tidak tersedia di browser ini. Buka situs lewat alamat https, atau pakai Upload Foto.", true);
    say("Membuka kamera...");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false, video: { facingMode: S.facing, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
    } catch (e) {
      return say(e && e.name === "NotAllowedError"
        ? "Izin kamera ditolak. Izinkan kamera lewat ikon gembok di samping alamat situs, lalu muat ulang. Bisa juga pakai Upload Foto."
        : "Kamera tidak bisa dibuka. Pastikan tidak sedang dipakai aplikasi lain, atau pakai Upload Foto.", true);
    }
    if (S.mode !== "ambil" || step !== 1 || document.hidden) { stream.getTracks().forEach(t => t.stop()); say(""); return; }
    S.stream = stream;
    video.srcObject = stream;
    video.style.transform = S.facing === "user" ? "scaleX(-1)" : "";
    try { await video.play(); } catch { /* autoplay is muted, play() only fails if the stream ended */ }
    say("");
    lock(false);
    try {
      const cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "videoinput");
      $("flip").hidden = cams.length < 2;
    } catch { $("flip").hidden = true; }
  }

  function stopCam() {
    if (S.stream) S.stream.getTracks().forEach(t => t.stop());
    S.stream = null;
    video.srcObject = null;
    $("shoot").disabled = true;
  }

  function lock(busy) {
    S.busy = busy;
    $("shoot").disabled = busy || !S.stream;
    $("flip").disabled = busy;
    $("timer").disabled = busy;
    document.querySelectorAll("#formats input").forEach(i => { i.disabled = busy; });
    renderThumbs();
  }

  function grab() {
    const w = video.videoWidth, h = video.videoHeight, r = geom().rects[0], k = cover(w, h, r.w, r.h);
    const s = Math.min(1, 2000 / Math.max(k.sw, k.sh)), c = document.createElement("canvas");
    c.width = Math.round(k.sw * s); c.height = Math.round(k.sh * s);
    const g = c.getContext("2d");
    if (S.facing === "user") { g.translate(c.width, 0); g.scale(-1, 1); } // match the mirrored preview
    g.drawImage(video, k.sx, k.sy, k.sw, k.sh, 0, 0, c.width, c.height);
    return c;
  }

  async function shoot(only) {
    if (S.busy || !S.stream || !video.videoWidth) return;
    lock(true);
    const empty = S.photos.map((p, i) => (p ? -1 : i)).filter(i => i >= 0);
    const todo = only != null ? [only] : empty.length ? empty : S.photos.map((_, i) => i);
    const t = +$("timer").value, count = $("count");
    for (const i of todo) {
      if (S.photos.length > 1) say(`Foto ${i + 1} dari ${S.photos.length}`);
      for (let n = t; n > 0; n--) { count.textContent = n; await wait(1000); }
      count.textContent = "";
      if (!S.stream) break; // camera was closed mid-countdown
      S.photos[i] = grab(); S.rev++;
      count.classList.remove("flash"); void count.offsetWidth; count.classList.add("flash");
      renderThumbs();
      if (todo.length > 1) await wait(700);
    }
    say("");
    lock(false);
    if (S.photos.every(Boolean)) toEdit();
  }

  function renderThumbs() {
    const box = $("thumbs");
    box.replaceChildren();
    S.photos.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.disabled = S.busy;
      const act = S.mode === "ambil" ? "ulangi" : "ganti";
      b.setAttribute("aria-label", p ? `Foto ${i + 1}, ketuk untuk ${act}` : `Foto ${i + 1}, belum ada`);
      if (p) {
        b.className = "full";
        const t = document.createElement("canvas"), k = cover(p.width, p.height, 144, 144);
        t.width = t.height = 144;
        t.getContext("2d").drawImage(p, k.sx, k.sy, k.sw, k.sh, 0, 0, 144, 144);
        t.style.cssText = "width:100%;height:100%;display:block";
        b.append(t);
      } else b.textContent = i + 1;
      b.onclick = () => (S.mode === "ambil" ? shoot(i) : pick(i));
      box.append(b);
    });
    const done = S.photos.filter(Boolean).length, all = done === S.photos.length;
    $("thumbHint").textContent = all ? "Foto siap. Ketuk foto kecil untuk mengulang."
      : S.mode === "upload" ? (S.photos.length > 1 ? "Pilih 3 foto sekaligus, atau satu per satu." : "Pilih satu foto.")
      : S.photos.length > 1 ? "Tekan Jepret: tiga foto diambil berurutan dengan hitung mundur." : "Tekan Jepret untuk mengambil foto.";
    $("toEdit").disabled = S.busy || !all;
  }

  let target = -1;
  function pick(i) {
    target = i;
    const f = $("file");
    f.multiple = i < 0 && S.photos.length > 1;
    f.click();
  }
  $("file").onchange = e => { const files = [...e.target.files]; e.target.value = ""; addFiles(files, target); };
  $("pick").onclick = () => pick(-1);

  async function addFiles(files, at) {
    const imgs = files.filter(f => f.type.startsWith("image/"));
    if (!imgs.length) return say("Itu bukan file gambar. Pilih foto JPG atau PNG.", true);
    say("Memuat foto...");
    let next = 0, bad = 0;
    for (const f of imgs.slice(0, S.photos.length)) {
      let i = at >= 0 ? at : S.photos.findIndex(p => !p);
      if (i < 0) i = next++ % S.photos.length;
      at = -1;
      try { S.photos[i] = await decodeFile(f, 2000); S.rev++; } catch { bad++; }
    }
    say(bad ? "Ada foto yang tidak bisa dibaca. Simpan ulang sebagai JPG, lalu pilih lagi." : "", !!bad);
    renderThumbs();
    if (!bad && S.photos.every(Boolean)) toEdit();
  }

  const drop = $("drop");
  ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => addFiles([...e.dataTransfer.files], -1));

  /* ---------- step 2: decorate ---------- */

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  const font = (w, px) => `${w} ${px}px "Baloo 2", system-ui, sans-serif`;
  const dateText = () => "Pabiringa, " + new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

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

  const itemH = it => (it.w * it.img.height) / it.img.width;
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

  /* ---------- text layers ---------- */

  const mix = (a, b, k) => "#" + [1, 3, 5].map(i =>
    Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");

  function burst(c, cx, cy, rx, ry, n = 14) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * i) / n - Math.PI / 2, k = i % 2 ? 0.8 : 1;
      c.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
    }
    c.closePath();
  }

  // Each text layer is drawn into its own bitmap, so the canvas moves, scales and rotates it like a sticker.
  function renderText(t) {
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
  function retext(t) { const k = t.w / t.img.width; t.img = renderText(t); t.w = t.img.width * k; }

  function textItem(p) {
    const t = { kind: "text", name: "Teks", text: p.text, font: p.font, color: p.color, fx: p.fx, rot: 0 };
    t.img = renderText(t);
    return t;
  }
  function addText(p) {
    const g = geom(), t = textItem(p);
    t.w = Math.min(g.W * 0.84, t.img.width * 0.5 * (g.W / 1080));
    t.x = g.W / 2; t.y = g.H * 0.4;
    S.items.push(t);
    select(S.items.length - 1);
    draw();
    if (p.edit) { $("txt").focus(); $("txt").select(); }
  }

  function syncText(t) {
    $("txt").value = t.text; $("font").value = t.font; $("colorAny").value = t.color;
    document.querySelectorAll("#colors input").forEach(i => { i.checked = i.value === t.color; });
    document.querySelectorAll("#effects input").forEach(i => { i.checked = i.value === t.fx; });
  }
  const editText = fn => { const t = S.items[S.sel]; if (t && t.kind === "text") { fn(t); retext(t); redraw(); } };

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
  function frameFill(c, fr, W, H) {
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
  const markReady = loadImage("assets/kkn/logo-ugm-kkn.png").then(i => { mark = onPill(i); if (step === 2) draw(); }, () => {});
  function drawMark(g) {
    if (!mark) return;
    const b = markBox(g.W, g.H, mark.width / mark.height);
    ctx.drawImage(mark, b.x, b.y, b.w, b.h);
  }

  function draw(clean) {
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
  let raf = 0;
  const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };

  // Returns the index after cleanup: an emptied text layer is dropped once the user moves on.
  function select(i) {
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

  // Logo UMKM sits top-left, stickers land in the middle.
  function addItem(img, name, kind) {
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

  function removeSelected() {
    const it = S.items[S.sel];
    if (!it) return;
    S.items.splice(S.sel, 1);
    S.sel = -1;
    if (it.kind === "logo") { $("logoSel").value = ""; store.set(KEY.used, ""); }
    select(-1);
    draw();
  }

  function hit(x, y) {
    for (let i = S.items.length - 1; i >= 0; i--) {
      const it = S.items[i], a = (-it.rot * Math.PI) / 180, dx = x - it.x, dy = y - it.y;
      const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(lx) <= it.w / 2 + 10 && Math.abs(ly) <= itemH(it) / 2 + 10) return i;
    }
    return -1;
  }
  function pt(e) {
    const r = out.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * out.width) / r.width, y: ((e.clientY - r.top) * out.height) / r.height };
  }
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
  $("size").oninput = e => { const it = S.items[S.sel]; if (it) { it.w = (geom().W * e.target.value) / 100; redraw(); } };
  $("rot").oninput = e => { const it = S.items[S.sel]; if (it) { it.rot = +e.target.value; redraw(); } };
  $("del").onclick = removeSelected;
  $("next").onclick = () => { if (S.items.length) { select((S.sel + 1) % S.items.length); draw(); } };
  $("dup").onclick = () => {
    const it = S.items[S.sel];
    if (it) { S.items.push({ ...it, x: it.x + 40, y: it.y + 40 }); select(S.items.length - 1); draw(); }
  };
  out.addEventListener("dblclick", () => { const t = S.items[S.sel]; if (t && t.kind === "text") { $("txt").focus(); $("txt").select(); } });

  // SVG stickers are rasterised once at 900 px so they stay sharp when enlarged and export reliably.
  const BMP = {};
  function bitmap(src, max = 900) {
    return (BMP[src] ||= loadImage(src).then(img => {
      const s = max / Math.max(img.width, img.height), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return c;
    }).catch(e => { delete BMP[src]; throw e; }));
  }
  STICKERS.forEach(([group, list]) => {
    const h = document.createElement("p"), row = document.createElement("div");
    h.className = "hint"; h.textContent = group; row.className = "stickers";
    list.forEach(([name, file]) => {
      const src = `assets/stiker/${file}.svg`, b = document.createElement("button"), im = new Image();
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

  Object.entries(FONTS).forEach(([id, f]) => { const o = new Option(f[0], id); o.style.fontFamily = `"${f[1]}"`; $("font").append(o); });
  COLORS.forEach(([name, hex]) => {
    const l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
    i.type = "radio"; i.name = "tcolor"; i.value = hex; i.setAttribute("aria-label", name);
    i.onchange = () => editText(t => { t.color = hex; $("colorAny").value = hex; });
    s.className = "swatch big"; s.style.background = hex; l.title = name;
    l.append(i, s);
    $("colors").append(l);
  });
  chips("effects", "fx", FX, "", v => editText(t => { t.fx = v; }));
  $("txt").oninput = e => editText(t => { t.text = e.target.value; });
  $("font").onchange = e => editText(t => { t.font = e.target.value; });
  $("colorAny").oninput = e => editText(t => {
    t.color = e.target.value;
    document.querySelectorAll("#colors input").forEach(i => { i.checked = false; });
  });
  $("addText").onclick = () => addText(BLANK);
  function buildPresets() {
    $("presets").replaceChildren(...PRESETS.map(p => {
      const b = document.createElement("button"), im = new Image();
      b.type = "button"; b.setAttribute("aria-label", "Tambah teks " + p.text);
      im.src = renderText(p).toDataURL(); im.alt = "";
      b.append(im);
      b.onclick = () => addText(p);
      return b;
    }));
  }

  function logoOptions() {
    const sel = $("logoSel");
    sel.replaceChildren(new Option("Tanpa logo", ""));
    if (store.get(KEY.own)) sel.append(new Option("Logo saya (tersimpan di perangkat ini)", "own"));
    LOGO_UMKM.forEach(l => sel.append(new Option(l.nama, l.id)));
    if (!LOGO_UMKM.length) { const o = new Option("Logo UMKM dari tim: sedang didesain", "soon"); o.disabled = true; sel.append(o); }
  }

  async function useLogo(id, quiet) {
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
      if (!quiet) say("File logo gagal dimuat. Cek nama file di data.js.", true);
      draw();
    }
  }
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

  function syncControls() {
    const sw = f => f.css || (f.grad ? `linear-gradient(${f.diag ? "135deg" : "180deg"}, ${f.grad.join(", ")})` : f.bg);
    chips("frames", "frame", FRAMES.map(f => [f.id, f.name, sw(f)]), S.frame, v => { S.frame = v; S.framePicked = true; draw(); });
    chips("filters", "filter", FILTERS, S.filter, v => { S.filter = v; draw(); });
    $("judul").value = S.judul; $("note").value = S.note; $("date").checked = S.date;
  }
  $("judul").oninput = e => { S.judul = e.target.value.trim(); redraw(); };
  $("note").oninput = e => { S.note = e.target.value.trim(); redraw(); };
  $("date").onchange = e => { S.date = e.target.checked; draw(); };

  /* ---------- templates ---------- */

  // x and width scale with the canvas; y maps onto the photo area (top..top+height), so the
  // name-and-price band below the photo stays clear.
  async function makeItems(t, W, top, height) {
    return Promise.all(t.items.map(async ([type, ref, x, y, w, rot]) => {
      const it = type === "t" ? textItem(preset(ref))
        : { kind: "sticker", name: STICKER_NAME[ref], img: await bitmap(`assets/stiker/${ref}.svg`) };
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
      select(-1); syncControls(); draw();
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
  function buildTemplates() {
    $("templates").replaceChildren(...TEMPLATES.map(t => {
      const b = document.createElement("button"), im = new Image(), n = document.createElement("span");
      b.type = "button"; n.textContent = t.name; im.alt = "";
      templateThumb(t).then(c => { im.src = c.toDataURL(); }, () => {});
      b.append(im, n);
      b.onclick = () => useTemplate(t);
      return b;
    }));
  }

  /* ---------- tool tabs (WAI-ARIA tabs: click, or arrow keys inside the tab row) ---------- */

  const tabs = [...document.querySelectorAll('#tools [role="tab"]')];
  function showTab(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.onclick = () => showTab(t);
    t.onkeydown = e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      showTab(n); n.focus();
    };
  });

  function stepMark(n) {
    document.querySelectorAll("#steps li").forEach((li, i) => {
      if (i === n - 1) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
  }

  function toEdit() {
    if (!S.photos.every(Boolean)) return;
    step = 2;
    stepMark(2);
    stopCam();
    say("");
    video.hidden = true; drop.hidden = true; out.hidden = false; $("shoot").hidden = true;
    $("stage").classList.add("editing");
    $("step1").hidden = true; $("step2").hidden = false;
    syncControls();
    draw();
    // A remembered logo is for catalog photos; a tourist strip only gets one when the link asked for it.
    if (S.wantLogo && (S.logoFromUrl || S.format !== "strip") && !S.items.some(i => i.kind === "logo")) useLogo(S.wantLogo, !S.logoFromUrl);
    S.wantLogo = "";
    $("stage").scrollIntoView({ block: "start", behavior: "smooth" });
  }
  $("toEdit").onclick = toEdit;
  $("back").onclick = () => showStep1();

  /* ---------- export ---------- */

  function fileName() {
    const name = S.judul || (S.items.find(i => i.kind === "text") || {}).text || "foto";
    const slug = name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "foto";
    const d = new Date(), p = n => String(n).padStart(2, "0");
    return `pabiringa-${slug}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.jpg`;
  }
  async function toBlob() {
    await markReady; // the watermark goes on every export
    draw(true); // without the selection outline
    return new Promise((ok, fail) => {
      try { out.toBlob(b => { draw(); if (b) ok(b); else fail(new Error("empty")); }, "image/jpeg", 0.92); }
      catch (e) { draw(); fail(e); }
    });
  }
  function exportFail(e) {
    say(e && e.name === "SecurityError"
      ? "Browser memblokir unduhan karena halaman dibuka langsung dari file. Buka lewat alamat situs (https) atau server lokal."
      : "Foto gagal dibuat. Coba lagi.", true);
  }
  $("save").onclick = async () => {
    try {
      const url = URL.createObjectURL(await toBlob()), a = document.createElement("a");
      a.href = url; a.download = fileName();
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      say("Foto sudah diunduh. Cari di folder Unduhan (Downloads).");
      stepMark(3);
    } catch (e) { exportFail(e); }
  };
  const canShareFiles = (() => {
    try { return !!navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] }); }
    catch { return false; }
  })();
  $("share").hidden = !canShareFiles;
  $("share").onclick = async () => {
    try {
      const file = new File([await toBlob()], fileName(), { type: "image/jpeg" });
      await navigator.share({ files: [file], title: S.judul || "Photobooth Pabiringa" });
      stepMark(3);
    } catch (e) { if (!e || e.name !== "AbortError") exportFail(e); }
  };

  /* ---------- mode + start ---------- */

  function showStep1() {
    step = 1;
    stepMark(1);
    $("step1").hidden = false; $("step2").hidden = true; out.hidden = true;
    $("stage").classList.remove("editing");
    const up = S.mode === "upload";
    video.hidden = up; drop.hidden = !up; $("camCtl").hidden = up; $("shoot").hidden = up;
    previewShape();
    renderThumbs();
    if (up) { stopCam(); say(""); } else startCam();
  }

  function setMode() {
    S.mode = location.hash === "#upload" ? "upload" : "ambil";
    const up = S.mode === "upload";
    document.title = (up ? "Upload Foto" : "Ambil Foto") + " · Photobooth Pabiringa";
    $("pageTitle").textContent = up ? "Upload Foto" : "Ambil Foto";
    $("lead").textContent = up
      ? "Pilih ukuran, lalu pilih foto dari perangkatmu."
      : "Pilih ukuran, lalu tekan tombol bulat Jepret.";
    $("back").textContent = up ? "Ganti foto" : "Foto ulang";
    document.querySelectorAll(".top nav a[data-mode]").forEach(a => {
      if (a.dataset.mode === S.mode) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    showStep1();
  }

  $("shoot").onclick = () => shoot();
  $("flip").onclick = () => { S.facing = S.facing === "user" ? "environment" : "user"; startCam(); };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCam(); else if (step === 1 && S.mode === "ambil" && !S.stream) startCam();
  });
  window.addEventListener("hashchange", setMode);
  // Mode links only change the hash here, so switching keeps the chosen format and photos.
  document.querySelectorAll(".top nav a[data-mode]").forEach(a => { a.href = "#" + a.dataset.mode; });

  chips("formats", "format", Object.entries(FORMATS).map(([k, f]) => [k, f.label]), S.format, f => {
    setFormat(f);
    if (S.mode === "ambil" && step === 1) startCam();
  });
  setFormat(S.format);
  logoOptions();
  setMode();
  buildPresets();
  fontsReady.then(() => {
    buildPresets();
    buildTemplates();
    S.items.forEach(t => { if (t.kind === "text") retext(t); });
    if (step === 2) draw();
  });
})();
