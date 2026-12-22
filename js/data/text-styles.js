// Fonts, colours, effects and ready-made styles in the Teks tab.
import { DARK } from "../core/color.js";

// id: [label, CSS family, weight]. The font files are in assets/fonts and declared in css/base.css.
export const FONTS = {
  bulat: ["Bulat", "Baloo 2", 800], rapi: ["Rapi", "Plus Jakarta Sans", 800], gembul: ["Gembul", "Bagel Fat One", 400],
  pantai: ["Pantai", "Pacifico", 400], tangan: ["Tulisan tangan", "Caveat", 700],
};

export const COLORS = [["Putih", "#ffffff"], ["Ungu gelap", DARK], ["Pink", "#ff4fa3"], ["Kuning", "#ffd23f"], ["Hijau muda", "#a6e22e"],
  ["Biru langit", "#22b8f0"], ["Laut", "#1b6472"], ["Lila", "#9b7bff"], ["Oranye", "#ff6b3d"]];

// Effect ids must match renderText() in js/booth/text-render.js.
export const EFFECTS = [["polos", "Polos"], ["garis", "Garis tepi"], ["bayangan", "Bayangan"], ["pita", "Pita"], ["ledakan", "Ledakan"], ["krom", "Krom Y2K"]];

// What the "Tambah teks" button adds.
export const BLANK = { text: "Tulis di sini", font: "bulat", color: "#ffffff", fx: "garis", edit: true };

// Templates in templates.js point to these by their text, so keep each text unique.
export const PRESETS = [
  { text: "PROMO", font: "gembul", color: "#ff4fa3", fx: "garis" },
  { text: "BARU!", font: "gembul", color: "#ffd23f", fx: "ledakan" },
  { text: "DISKON", font: "gembul", color: "#ff4fa3", fx: "ledakan" },
  { text: "Rp00.000", font: "rapi", color: "#1b6472", fx: "pita", edit: true },
  { text: "Best seller", font: "gembul", color: "#ffd23f", fx: "garis" },
  { text: "Pre-order", font: "rapi", color: "#9b7bff", fx: "pita" },
  { text: "Stok terbatas", font: "rapi", color: "#ff6b3d", fx: "pita" },
  { text: "Pesan sekarang", font: "bulat", color: "#22b8f0", fx: "pita" },
  { text: "Siap kirim", font: "rapi", color: "#a6e22e", fx: "pita" },
  { text: "Buka setiap hari", font: "bulat", color: "#ffffff", fx: "pita" },
  { text: "Asli Pabiringa", font: "bulat", color: "#ff7ac8", fx: "pita" },
  { text: "Oleh-oleh khas Jeneponto", font: "bulat", color: "#ffd23f", fx: "garis" },
  { text: "Dijamin enak", font: "tangan", color: "#ffffff", fx: "bayangan" },
  { text: "Halo dari Pabiringa!", font: "pantai", color: "#ffffff", fx: "garis" },
  { text: "Liburan di Tamarunang", font: "pantai", color: "#ffffff", fx: "bayangan" },
  { text: "Jeneponto", font: "gembul", color: "#22b8f0", fx: "krom" },
];
