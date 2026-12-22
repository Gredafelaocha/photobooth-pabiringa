# Photobooth Pabiringa

Photobooth online untuk foto katalog UMKM dan foto wisata Kelurahan Pabiringa, Jeneponto.

https://photobooth-pabiringa.vercel.app

## Fitur

- Ambil foto dari kamera atau upload dari perangkat
- Ukuran 1:1, 4:5, 9:16, dan strip 3 foto
- Template, teks, stiker, logo usaha, bingkai, dan filter
- Unduh hasil sebagai JPG

## Struktur

| Lokasi | Isi |
|---|---|
| `*.html` | Halaman situs |
| `css/` | Tampilan, satu file per halaman |
| `js/booth/` | Editor foto |
| `js/data/` | Daftar stiker, bingkai, template, gaya teks, dan logo UMKM |
| `js/components/` | Header dan footer |
| `js/core/` | Fungsi umum |
| `assets/` | Logo, stiker, dan font |

## Menjalankan di komputer

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Tes: `node tests/core.test.js`.
