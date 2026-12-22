// Bingkai tab: frame and filter chips from js/data/frames.js.
import { S } from "../state.js";
import { FRAMES, FILTERS } from "../../data/frames.js";
import { chips } from "../ui.js";
import { draw } from "../render.js";

const swatch = f => f.css || (f.grad ? `linear-gradient(${f.diag ? "135deg" : "180deg"}, ${f.grad.join(", ")})` : f.bg);

// Rebuilt when step 2 opens and after a template, so the checked chip matches the design.
export function syncFrameTab() {
  chips("frames", "frame", FRAMES.map(f => [f.id, f.name, swatch(f)]), S.frame, v => { S.frame = v; S.framePicked = true; draw(); });
  chips("filters", "filter", FILTERS, S.filter, v => { S.filter = v; draw(); });
}
