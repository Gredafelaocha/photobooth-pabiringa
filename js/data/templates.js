// One-tap designs in the Template tab.
// Item: ["t", text of a preset in text-styles.js] or ["s", sticker file], then x, y, width and rotation in degrees.
// x and width are fractions of the canvas width, y of the photo area, so one template fits every format.
// Keep the top corners free: the UMKM logo goes top-left and the watermark top-right.
export const TEMPLATES = [
  { name: "Promo", frame: "ceri", items: [["t", "PROMO", .7, .14, .44, 8], ["t", "DISKON", .2, .8, .28, -10],
    ["t", "Rp00.000", .72, .85, .38, -4], ["s", "kilau", .9, .33, .12, 0]] },
  { name: "Produk baru", frame: "langit", items: [["t", "BARU!", .8, .17, .3, 12], ["t", "Pesan sekarang", .5, .88, .52, 0],
    ["s", "bintang", .12, .7, .14, -10], ["s", "gelembung", .88, .6, .16, 0]] },
  { name: "Best seller", frame: "matahari", items: [["t", "Best seller", .64, .12, .56, -3], ["s", "mahkota", .86, .28, .18, 14],
    ["t", "Rp00.000", .74, .86, .36, -4], ["s", "kilau", .13, .8, .12, 0]] },
  { name: "Oleh-oleh", frame: "pasir", items: [["t", "Asli Pabiringa", .74, .13, .42, 6],
    ["t", "Oleh-oleh khas Jeneponto", .5, .88, .84, 0], ["s", "gula-merah", .14, .7, .2, -6], ["s", "pohon-lontar", .88, .62, .18, 4]] },
  { name: "Kenangan pantai", frame: "senja", items: [["t", "Halo dari Pabiringa!", .47, .1, .66, -4],
    ["t", "Liburan di Tamarunang", .5, .9, .7, 0], ["s", "matahari", .86, .27, .2, 0], ["s", "kerang", .12, .74, .14, -12],
    ["s", "ikan", .86, .74, .18, 8]] },
  { name: "Pre-order", frame: "kotak", items: [["t", "Pre-order", .66, .12, .5, -3], ["t", "Pesan sekarang", .5, .88, .52, 0],
    ["s", "chat", .86, .32, .18, 8], ["s", "panah", .16, .62, .2, -10]] },
];
