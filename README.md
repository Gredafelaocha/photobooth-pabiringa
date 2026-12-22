# Photobooth Pabiringa

Editor foto ala Canva, versi khusus untuk UMKM dan wisata Kelurahan Pabiringa, Binamu, Jeneponto. Open source (lisensi MIT). Dibuat oleh tim KKN-PPM UGM Periode IV 2026 Butta Bulaeng.

Situs: https://photobooth-pabiringa.vercel.app

Situs statis (HTML, CSS, JavaScript biasa, tanpa framework dan tanpa build). Foto diolah di perangkat pengguna (HP, tablet, atau komputer) dan tidak dikirim ke mana pun.

## Halaman

| File | Isi |
|---|---|
| `index.html` | Beranda, cara pakai, dan pilihan ukuran foto |
| `booth.html#ambil` | Ambil foto dari kamera, lalu hias dan unduh |
| `booth.html#upload` | Upload foto dari perangkat, lalu hias dan unduh |
| `logo.html` | Galeri logo UMKM hasil desain tim |
| `kuliner.html` | Funfact kuliner Jeneponto |
| `wisata.html` | Funfact UMKM dan wisata Pabiringa |

Ukuran foto: persegi 1:1 (katalog WhatsApp Business, Google Maps, marketplace), potret 4:5, story 9:16, dan strip 3 foto.

## Struktur folder

```
├── *.html                  lima halaman (alamatnya tetap, jadi tautan lama tidak rusak)
├── css/
│   ├── base.css            font, warna, tombol, dipakai semua halaman
│   ├── layout.css          header, menu, footer
│   └── home.css, booth.css, logo.css, funfact.css   satu file per halaman
├── js/
│   ├── components/         site-header.js dan site-footer.js, dipakai semua halaman
│   ├── core/               fungsi umum: ukuran foto dan crop (layout.js), warna (color.js), browser (browser.js)
│   ├── data/               daftar yang sering diubah tim: logo UMKM, stiker, bingkai, gaya teks, template
│   ├── booth/              editor foto (booth.html), satu file per bagian, lihat tabel di bawah
│   │   └── tabs/           satu file per tab alat hias
│   └── pages/              skrip halaman lain (logo-gallery.js untuk logo.html)
├── assets/
│   ├── brand/              logo KKN, baris logo UGM · DPKM · Butta Bulaeng (watermark), favicon
│   ├── stickers/           35 stiker SVG
│   ├── fonts/              5 font (woff2) dan lisensinya
│   └── umkm-logos/         logo UMKM buatan tim
└── tests/core.test.js      tes perhitungan, jalankan dengan node
```

Header dan footer cukup diubah di satu tempat, yaitu `js/components/`, lalu semua halaman ikut berubah.

### Isi `js/booth/`

| File | Mengurus |
|---|---|
| `main.js` | Titik awal: pindah langkah Foto, Hias, Unduh dan mode `#ambil` atau `#upload` |
| `state.js` | Data editor yang dipakai bersama, ukuran dan tata letak desain, baris status |
| `capture.js` | Langkah 1: pilih ukuran, kamera dan hitung mundur, upload foto, foto kecil |
| `render.js` | Semua yang digambar di kanvas: bingkai, filter, nama dan harga, lapisan, watermark |
| `text-render.js` | Gambar tulisan dengan font dan efeknya |
| `layers.js` | Pilih, geser, ubah ukuran, putar, salin, dan hapus lapisan (jari, mouse, keyboard) |
| `ui.js` | Pilihan bulat (chips), penanda langkah, tab alat |
| `export.js` | Unduh dan bagikan foto JPG |
| `tabs/template.js`, `text.js`, `sticker.js`, `logo.js`, `frame.js`, `label.js` | Tab Template, Teks, Stiker, Logo, Bingkai, Nama & harga |

## Kalau ada masalah

Buka konsol browser dulu (klik kanan, **Inspect**, tab **Console**). Pesan error di sana menyebut nama file dan nomor barisnya.

| Gejala | Cek di |
|---|---|
| Halaman putih, tombol tidak bereaksi, atau header hilang | Konsol browser. Situs harus dibuka lewat alamat `https://` atau `http://localhost`, bukan dengan double-click file |
| Kamera tidak terbuka | Izin kamera di browser (ikon gembok di samping alamat), lalu `js/booth/capture.js` |
| Foto tidak bisa dipilih atau gagal dimuat | `js/booth/capture.js` (fungsi `addFiles`) dan `js/core/browser.js` (`decodeFile`) |
| Stiker tidak muncul | Nama file di `js/data/stickers.js` harus sama dengan file di `assets/stickers/` |
| Template berantakan | Posisi di `js/data/templates.js`, teksnya harus ada di `PRESETS` pada `js/data/text-styles.js` |
| Huruf di foto salah atau tulisan jadi kotak | File di `assets/fonts/` dan `@font-face` di `css/base.css` |
| Logo UMKM tidak muncul | Daftar di `js/data/umkm-logos.js` dan file di `assets/umkm-logos/` |
| Watermark tidak muncul | `assets/brand/logo-ugm-dpkm-kkn.png` dan fungsi `drawMark` di `js/booth/render.js` |
| Tampilan berantakan di satu halaman saja | CSS halaman itu di `css/`, misalnya `css/booth.css` untuk editor |
| Tombol unduh tidak menghasilkan file | `js/booth/export.js` |

## Menambah logo UMKM

1. Simpan logo sebagai PNG berlatar transparan, sisi terpanjang minimal 600 px.
2. Taruh di `assets/umkm-logos/`, misalnya `assets/umkm-logos/nama-usaha.png`.
3. Tambahkan satu baris di `js/data/umkm-logos.js`:
   ```js
   { id: "nama-usaha", nama: "Nama Usaha", usaha: "Jenis produk", file: "assets/umkm-logos/nama-usaha.png" },
   ```

Logo langsung muncul di `logo.html` dan di tab Logo saat menghias foto.

## Mengubah stiker, gaya teks, bingkai, dan template

- Stiker ada di `assets/stickers/` dalam format SVG biasa. Buka di Figma, Inkscape, atau Illustrator, ubah, lalu simpan dengan nama file yang sama.
- Stiker baru: simpan SVG di folder itu, lalu tambahkan `["Nama", "nama-file"]` ke `js/data/stickers.js`.
- Gaya teks siap pakai ada di `PRESETS` pada `js/data/text-styles.js`. Satu baris berisi teks, huruf, warna, dan efek.
- Bingkai dan filter ada di `js/data/frames.js`.
- Template ada di `js/data/templates.js`: bingkai, lalu daftar teks dan stiker beserta posisinya (dalam pecahan lebar dan tinggi foto).

## Watermark

Setiap foto yang diunduh atau dibagikan otomatis diberi watermark kecil logo UGM, DPKM, dan Butta Bulaeng di pojok kanan atas. Watermark ini bukan lapisan, jadi tidak bisa digeser atau dihapus dari editor. Logo UMKM ada di pojok kiri atas, sehingga keduanya tidak bertabrakan.

## Mencoba di komputer

Kamera, modul JavaScript, dan tombol unduh butuh alamat `http://localhost` atau `https://`. Membuka file HTML langsung (double-click) tidak cukup.

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Tes perhitungan crop, warna teks, dan posisi watermark: `node tests/core.test.js`.

## Online di Vercel

Situs ini sudah tersambung ke Vercel (proyek `photobooth-pabiringa`). Tidak ada build: Vercel langsung menyajikan file apa adanya.

- Kalau repositori GitHub sudah tersambung ke proyek Vercel, setiap `git push` ke `main` otomatis memperbarui situs.
- Tanpa sambungan Git, perbarui dari folder ini dengan `vercel deploy --prod`.

## Lisensi dan kredit

- Kode dan stiker di `assets/stickers/`: lisensi MIT (lihat `LICENSE`). Boleh dipakai, diubah, dan dibagikan lagi, termasuk untuk desa lain.
- Logo tidak termasuk lisensi MIT: logo UGM milik Universitas Gadjah Mada, logo DPKM milik Direktorat Pengabdian kepada Masyarakat UGM, logo Butta Bulaeng milik tim KKN Butta Bulaeng, dan logo di `assets/umkm-logos/` milik masing-masing usaha.
- Alur photobooth terinspirasi dari [The Photobooth](https://github.com/awksrj/web-photobooth-0) (ambil/upload foto, hitung mundur, strip, bingkai, filter) dan [photobooth-website](https://github.com/LanishaThomas/photobooth-website) oleh Lanisha Thomas, lisensi MIT (pilihan tema, stiker yang bisa digeser). Kode di sini ditulis ulang tanpa React.
- Font disimpan di `assets/fonts/` (subset latin), semuanya SIL Open Font License; teks lisensinya ada di folder yang sama: Baloo 2, Bagel Fat One, Pacifico, Caveat, Plus Jakarta Sans. Situs tidak memanggil Google Fonts, jadi tulisan di foto tetap memakai huruf yang benar walau jaringan lambat.
- Sumber setiap funfact ditautkan langsung di kartunya.
