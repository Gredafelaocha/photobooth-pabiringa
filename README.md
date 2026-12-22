# Photobooth Pabiringa

Editor foto ala Canva, versi khusus untuk UMKM dan wisata Kelurahan Pabiringa, Binamu, Jeneponto. Open source (lisensi MIT). Dibuat oleh tim KKN-PPM UGM Periode IV 2026 Butta Bulaeng.

Situs statis (HTML, CSS, JavaScript biasa). Tidak ada server, akun, atau build. Foto diolah di perangkat pengguna (HP, tablet, atau komputer) dan tidak dikirim ke mana pun.

## Halaman

| File | Isi |
|---|---|
| `index.html` | Beranda, cara pakai, dan pilihan ukuran foto |
| `booth.html#ambil` | Ambil foto dari kamera, lalu hias dan unduh |
| `booth.html#upload` | Upload foto dari perangkat, lalu hias dan unduh |
| `logo.html` | Galeri logo UMKM hasil desain tim |
| `kuliner.html` | Funfact kuliner Jeneponto |
| `wisata.html` | Funfact UMKM dan wisata Pabiringa |

Ukuran yang tersedia: persegi 1:1 (katalog WhatsApp Business, Google Maps, marketplace), potret 4:5, story 9:16, dan strip 3 foto.

## Isi editor

Alurnya tiga langkah yang selalu terlihat di atas halaman: Foto, Hias, Unduh. Alat hias dikelompokkan dalam enam tab. Semua lapisan (teks, stiker, logo) bisa diketuk, digeser, diubah ukuran, diputar, disalin, dan dihapus.

- **Template**: 6 desain sekali ketuk (Promo, Produk baru, Best seller, Oleh-oleh, Kenangan pantai, Pre-order). Tulisan dan stikernya tetap bisa diganti.
- **Teks**: isi bebas (boleh dua baris), 5 jenis huruf, 9 warna plus warna bebas, 6 efek (polos, garis tepi, bayangan, pita, ledakan, krom Y2K), dan 16 gaya siap pakai seperti "PROMO", "DISKON", label harga, "Pre-order", dan "Halo dari Pabiringa!".
- **Stiker**: 35 stiker bergaya Y2K dan Frutiger Aero dalam empat kelompok: Y2K dan Aero, Pantai, Produk lokal (garam, rumput laut, gula merah, pohon lontar, bakul, jagung, dan lainnya), serta Promo (label harga, panah, chat, tas belanja, mahkota, hadiah).
- **Logo UMKM**: dari galeri `logo.html` atau upload logo sendiri. Muncul di pojok kiri atas.
- **Bingkai dan filter**: 12 bingkai (termasuk gradasi langit, holo, senja, kotak Y2K, dan polkadot) dan 4 filter.
- **Nama & harga**: nama produk, harga, dan tanggal yang rapi di bawah foto untuk katalog.

**Watermark**: setiap foto yang diunduh atau dibagikan otomatis diberi watermark kecil logo UGM, DPKM, dan Butta Bulaeng di pojok kanan atas (`assets/kkn/logo-ugm-kkn.png`). Watermark ini bukan lapisan, jadi tidak bisa digeser atau dihapus dari editor. Tanda KKN juga ada di situsnya sendiri: header setiap halaman dan baris logo di footer.

## Menambah logo UMKM

1. Simpan logo sebagai PNG berlatar transparan, sisi terpanjang minimal 600 px.
2. Taruh di `assets/logo-umkm/`, misalnya `assets/logo-umkm/nama-usaha.png`.
3. Tambahkan satu baris di `data.js`:
   ```js
   { id: "nama-usaha", nama: "Nama Usaha", usaha: "Jenis produk", file: "assets/logo-umkm/nama-usaha.png" },
   ```

Logo langsung muncul di `logo.html` dan di pilihan logo saat menghias foto.

## Mengubah atau menambah stiker, gaya teks, dan template

- Stiker ada di `assets/stiker/` dalam format SVG biasa. Buka di Figma, Inkscape, atau Illustrator, ubah, lalu simpan dengan nama file yang sama.
- Stiker baru: simpan SVG di folder itu, lalu tambahkan `["Nama", "nama-file"]` ke daftar `STICKERS` di `booth.js`.
- Gaya teks siap pakai ada di daftar `PRESETS` di `booth.js`. Satu baris berisi teks, huruf, warna, dan efek.
- Template ada di daftar `TEMPLATES` di `booth.js`: bingkai, lalu daftar teks dan stiker beserta posisinya (dalam pecahan lebar dan tinggi foto).

## Mencoba di komputer

Kamera dan tombol unduh butuh alamat `http://localhost` atau `https://`. Membuka file HTML langsung (double-click) tidak cukup.

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Tes perhitungan crop, warna teks, dan posisi watermark: `node test.js`.

## Online gratis lewat GitHub Pages

1. Buat repository baru di GitHub, misalnya `photobooth-pabiringa`.
2. Di halaman repository, klik **Add file > Upload files**, seret semua isi folder ini, lalu **Commit changes**.
3. Buka **Settings > Pages**. Di **Branch**, pilih `main` dan folder `/ (root)`, lalu **Save**.
4. Tunggu sekitar satu menit. Alamatnya muncul di halaman yang sama: `https://<username>.github.io/photobooth-pabiringa/`.

## Lisensi dan kredit

- Kode dan stiker di `assets/stiker/`: lisensi MIT (lihat `LICENSE`). Boleh dipakai, diubah, dan dibagikan lagi, termasuk untuk desa lain.
- Logo tidak termasuk lisensi MIT: logo UGM milik Universitas Gadjah Mada, logo DPKM milik Direktorat Pengabdian kepada Masyarakat UGM, logo Butta Bulaeng milik tim KKN Butta Bulaeng, dan logo di `assets/logo-umkm/` milik masing-masing usaha.
- Alur photobooth terinspirasi dari [The Photobooth](https://github.com/awksrj/web-photobooth-0) (ambil/upload foto, hitung mundur, strip, bingkai, filter) dan [photobooth-website](https://github.com/LanishaThomas/photobooth-website) oleh Lanisha Thomas, lisensi MIT (pilihan tema, stiker yang bisa digeser). Kode di sini ditulis ulang tanpa React.
- Font disimpan di `assets/fonts/` (subset latin), semuanya SIL Open Font License; teks lisensinya ada di folder yang sama: Baloo 2, Bagel Fat One, Pacifico, Caveat, Plus Jakarta Sans. Situs tidak memanggil Google Fonts, jadi tulisan di foto tetap memakai huruf yang benar walau jaringan lambat.
- Sumber setiap funfact ditautkan langsung di kartunya.
