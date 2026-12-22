// Run: node tests/core.test.js
import assert from "node:assert";
import { cover, slots, FORMATS, markBox } from "../js/core/layout.js";
import { inkOn, DARK, mix } from "../js/core/color.js";

// Watermark stays small, fully inside every format, and in the top-right corner (logo row is about 4:1).
for (const f of Object.values(FORMATS)) {
  const b = markBox(f.w, f.h, 4);
  assert.ok(b.x > 0 && b.y > 0 && b.x + b.w < f.w && b.y + b.h < f.h, "watermark inside " + f.label);
  assert.ok(b.w <= f.w * 0.25, "watermark small on " + f.label);
  assert.ok(b.x > f.w / 2 && b.y + b.h < f.h * 0.1, "watermark top-right on " + f.label);
}

// Badge text picks the readable ink: dark on yellow/white, white on teal/dark.
assert.strictEqual(inkOn("#ffffff"), DARK);
assert.strictEqual(inkOn("#ffd23f"), DARK);
assert.strictEqual(inkOn("#1b6472"), "#ffffff");
assert.strictEqual(inkOn(DARK), "#ffffff");
assert.strictEqual(mix("#000000", "#ffffff", 0.5), "#808080");
assert.strictEqual(mix("#ff4fa3", "#ffffff", 0), "#ff4fa3");

// Wide 1600x900 photo into a square: crop sides, keep full height.
assert.deepStrictEqual(cover(1600, 900, 1000, 1000), { sx: 350, sy: 0, sw: 900, sh: 900 });
// Tall photo into a wide box: crop top/bottom.
const c = cover(900, 1600, 1600, 900);
assert.strictEqual(c.sw, 900); assert.ok(Math.abs(c.sy - 546.875) < 1e-9);

// Strip has 3 slots that stay inside the frame and above the caption band.
const s = slots("strip", 40, 200);
assert.strictEqual(s.length, 3);
assert.ok(s[2].y + s[2].h <= FORMATS.strip.h - 40 - 200 + 1e-9);
assert.strictEqual(slots("square", 40, 160).length, 1);
console.log("ok");
