// Teks tab and the text controls in the selection box: content, font, colour, effect and the ready-made styles.
import { S } from "../state.js";
import { $ } from "../../core/browser.js";
import { FONTS, COLORS, EFFECTS, BLANK, PRESETS } from "../../data/text-styles.js";
import { renderText, retext } from "../text-render.js";
import { redraw } from "../render.js";
import { chips } from "../ui.js";
import { addText } from "../layers.js";

export function syncText(t) {
  $("txt").value = t.text; $("font").value = t.font; $("colorAny").value = t.color;
  document.querySelectorAll("#colors input").forEach(i => { i.checked = i.value === t.color; });
  document.querySelectorAll("#effects input").forEach(i => { i.checked = i.value === t.fx; });
}

function editText(fn) { const t = S.items[S.sel]; if (t && t.kind === "text") { fn(t); retext(t); redraw(); } }

// Previews come from the real renderer, so main.js builds them again once the fonts have loaded.
export function buildPresets() {
  $("presets").replaceChildren(...PRESETS.map(p => {
    const b = document.createElement("button"), im = new Image();
    b.type = "button"; b.setAttribute("aria-label", "Tambah teks " + p.text);
    im.src = renderText(p).toDataURL(); im.alt = "";
    b.append(im);
    b.onclick = () => addText(p);
    return b;
  }));
}

export function initTextTab() {
  Object.entries(FONTS).forEach(([id, f]) => { const o = new Option(f[0], id); o.style.fontFamily = `"${f[1]}"`; $("font").append(o); });
  COLORS.forEach(([name, hex]) => {
    const l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
    i.type = "radio"; i.name = "tcolor"; i.value = hex; i.setAttribute("aria-label", name);
    i.onchange = () => editText(t => { t.color = hex; $("colorAny").value = hex; });
    s.className = "swatch big"; s.style.background = hex; l.title = name;
    l.append(i, s);
    $("colors").append(l);
  });
  chips("effects", "fx", EFFECTS, "", v => editText(t => { t.fx = v; }));
  $("txt").oninput = e => editText(t => { t.text = e.target.value; });
  $("font").onchange = e => editText(t => { t.font = e.target.value; });
  $("colorAny").oninput = e => editText(t => {
    t.color = e.target.value;
    document.querySelectorAll("#colors input").forEach(i => { i.checked = false; });
  });
  $("addText").onclick = () => addText(BLANK);
}
