// Frames and filters in the Bingkai tab.
// A frame fills with a flat colour (bg), a gradient (grad; diag = 135deg) or a two-colour tile (pat; dots = polkadot).
// ink and sub colour the name, price and date under the photo; css draws the small swatch of a tile.
export const FRAMES = [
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

// Filter ids must match tone() in js/booth/render.js.
export const FILTERS = [["asli", "Asli"], ["cerah", "Cerah"], ["hangat", "Hangat"], ["bw", "Hitam putih"]];
