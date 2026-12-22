// Entry point of booth.html: switches between step 1 (photos) and step 2 (decorate) and starts every module.
import { S, video, out, drop, say } from "./state.js";
import { $ } from "../core/browser.js";
import { FORMATS } from "../core/layout.js";
import { draw } from "./render.js";
import { retext, fontsReady } from "./text-render.js";
import { chips, initTabs, stepMark } from "./ui.js";
import { initCapture, setFormat, previewShape, renderThumbs, startCam, stopCam } from "./capture.js";
import { initLayers } from "./layers.js";
import { initTextTab, buildPresets } from "./tabs/text.js";
import { initStickerTab } from "./tabs/sticker.js";
import { initLogoTab, logoOptions, useLogo } from "./tabs/logo.js";
import { syncFrameTab } from "./tabs/frame.js";
import { initLabelTab, syncLabelTab } from "./tabs/label.js";
import { buildTemplates } from "./tabs/template.js";
import { initExport } from "./export.js";

function toEdit() {
  if (!S.photos.every(Boolean)) return;
  S.step = 2;
  stepMark(2);
  stopCam();
  say("");
  video.hidden = true; drop.hidden = true; out.hidden = false; $("shoot").hidden = true;
  $("stage").classList.add("editing");
  $("step1").hidden = true; $("step2").hidden = false;
  syncFrameTab(); syncLabelTab();
  draw();
  // A remembered logo is for catalog photos; a tourist strip only gets one when the link asked for it.
  if (S.wantLogo && (S.logoFromUrl || S.format !== "strip") && !S.items.some(i => i.kind === "logo")) useLogo(S.wantLogo, !S.logoFromUrl);
  S.wantLogo = "";
  $("stage").scrollIntoView({ block: "start", behavior: "smooth" });
}

function showStep1() {
  S.step = 1;
  stepMark(1);
  $("step1").hidden = false; $("step2").hidden = true; out.hidden = true;
  $("stage").classList.remove("editing");
  const up = S.mode === "upload";
  video.hidden = up; drop.hidden = !up; $("camCtl").hidden = up; $("shoot").hidden = up;
  previewShape();
  renderThumbs();
  if (up) { stopCam(); say(""); } else startCam();
}

// #ambil = camera, #upload = pick files.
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

initCapture(toEdit);
initLayers();
initStickerTab();
initTextTab();
initLogoTab();
initLabelTab();
initTabs();
initExport();

$("toEdit").onclick = toEdit;
$("back").onclick = () => showStep1();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopCam(); else if (S.step === 1 && S.mode === "ambil" && !S.stream) startCam();
});
window.addEventListener("hashchange", setMode);
// Mode links only change the hash here, so switching keeps the chosen format and photos.
document.querySelectorAll(".top nav a[data-mode]").forEach(a => { a.href = "#" + a.dataset.mode; });

chips("formats", "format", Object.entries(FORMATS).map(([k, f]) => [k, f.label]), S.format, f => {
  setFormat(f);
  if (S.mode === "ambil" && S.step === 1) startCam();
});
setFormat(S.format);
logoOptions();
setMode();
buildPresets();
fontsReady.then(() => {
  buildPresets();
  buildTemplates();
  S.items.forEach(t => { if (t.kind === "text") retext(t); });
  if (S.step === 2) draw();
});
