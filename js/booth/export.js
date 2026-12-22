// Step 3: download or share the finished photo as JPG. Every export carries the watermark (render.js).
import { S, out, say } from "./state.js";
import { $ } from "../core/browser.js";
import { draw, markReady } from "./render.js";
import { stepMark } from "./ui.js";

// pabiringa-<name or first text>-<yyyymmdd-hhmmss>.jpg
function fileName() {
  const name = S.judul || (S.items.find(i => i.kind === "text") || {}).text || "foto";
  const slug = name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "foto";
  const d = new Date(), p = n => String(n).padStart(2, "0");
  return `pabiringa-${slug}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.jpg`;
}

async function toBlob() {
  await markReady; // a download clicked before the logo decoded would ship without the watermark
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

export function initExport() {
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
  // The share button only shows where the browser can share image files (mostly phones).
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
}
