// Nama & harga tab: product name, price or note, and the date, printed under the photo by render.js.
import { S } from "../state.js";
import { $ } from "../../core/browser.js";
import { draw, redraw } from "../render.js";

export function syncLabelTab() {
  $("judul").value = S.judul; $("note").value = S.note; $("date").checked = S.date;
}

export function initLabelTab() {
  $("judul").oninput = e => { S.judul = e.target.value.trim(); redraw(); };
  $("note").oninput = e => { S.note = e.target.value.trim(); redraw(); };
  $("date").onchange = e => { S.date = e.target.checked; draw(); };
}
