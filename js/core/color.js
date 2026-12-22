// Colour helpers for text layers. No DOM here, so tests/core.test.js can run it under Node.
export const DARK = "#22183c";

// WCAG relative luminance of a #rrggbb colour.
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Text colour with the higher contrast on a badge colour (white and DARK tie at 0.207).
export const inkOn = hex => (lum(hex) > 0.207 ? DARK : "#ffffff");

// Blend two #rrggbb colours: k = 0 gives a, k = 1 gives b.
export const mix = (a, b, k) => "#" + [1, 3, 5].map(i =>
  Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
