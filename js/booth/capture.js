// Step 1: format, camera with countdown, photo upload and the small photo thumbnails.
import { S, video, drop, say, geom } from "./state.js";
import { $, decodeFile } from "../core/browser.js";
import { FORMATS, cover } from "../core/layout.js";

const wait = ms => new Promise(r => setTimeout(r, ms));
let onReady = () => {}; // set by initCapture: called once every photo slot is filled

export function setFormat(f) {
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
export function previewShape() {
  const r = geom().rects[0], ratio = r.w / r.h;
  video.style.aspectRatio = `${r.w} / ${r.h}`;
  video.style.width = `min(100%, ${(70 * ratio).toFixed(2)}vh)`;
}

export async function startCam() {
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
  // The user may have left the camera step while the permission prompt was open.
  if (S.mode !== "ambil" || S.step !== 1 || document.hidden) { stream.getTracks().forEach(t => t.stop()); say(""); return; }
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

export function stopCam() {
  if (S.stream) S.stream.getTracks().forEach(t => t.stop());
  S.stream = null;
  video.srcObject = null;
  $("shoot").disabled = true;
}

// Disables the capture controls during a countdown.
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

// only = retake one slot; otherwise fill the empty slots (or all of them) in a row.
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
  if (S.photos.every(Boolean)) onReady();
}

export function renderThumbs() {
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

let target = -1; // slot the file picker fills; -1 = the next empty ones
function pick(i) {
  target = i;
  const f = $("file");
  f.multiple = i < 0 && S.photos.length > 1;
  f.click();
}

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
  if (!bad && S.photos.every(Boolean)) onReady();
}

export function initCapture(ready) {
  onReady = ready;
  $("file").onchange = e => { const files = [...e.target.files]; e.target.value = ""; addFiles(files, target); };
  $("pick").onclick = () => pick(-1);
  ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => addFiles([...e.dataTransfer.files], -1));
  $("shoot").onclick = () => shoot();
  $("flip").onclick = () => { S.facing = S.facing === "user" ? "environment" : "user"; startCam(); };
}
