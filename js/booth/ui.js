// Small DOM builders used across the editor: radio chips, the step indicator and the tool tabs.
import { $ } from "../core/browser.js";

// Step indicator: 1 Foto, 2 Hias, 3 Unduh.
export function stepMark(n) {
  document.querySelectorAll("#steps li").forEach((li, i) => {
    if (i === n - 1) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
}

// Radio chips from [value, label, swatch colour?] rows.
export function chips(boxId, name, list, current, onPick) {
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

// Tool tabs follow the WAI-ARIA tabs pattern: click, or arrow keys inside the tab row.
export function initTabs() {
  const tabs = [...document.querySelectorAll('#tools [role="tab"]')];
  const show = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
    $(t.getAttribute("aria-controls")).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.onclick = () => show(t);
    t.onkeydown = e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      show(n); n.focus();
    };
  });
}
