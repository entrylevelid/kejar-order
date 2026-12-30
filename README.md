# Kejar Order
Game ojol pink antar pesanan. Three.js (gambar), Blender (model).

**Main langsung: https://entrylevelid.github.io/kejar-order/**

- Membangun: `npm install`, lalu `npm run build`. Uji aturan main: `npm test`.
- Main: buka `dist/kejar-order.html`, atau layani `dist/situs/` dengan server web apa saja.
- Satu berkas untuk HP: `dist/kejar-order.html` (6 MB, tidak butuh internet).

## Isi
- `src/dunia.js` aturan main (tanpa gambar), `src/dunia.test.js` ujinya: `node --test src/dunia.test.js`
- `src/gambar.js` Three.js, `src/suara.js` efek suara dan mesin (dibuat di browser, tanpa musik), `src/main.js` kendali dan layar
- `blender/pemain.py`, `lain.py`, `alam.py`: ubah model asli jadi ringan (warna + bayangan dibakar ke satu tekstur). `BLENDER=/jalan/ke/blender bash cek.sh blender/lain.py "angkot warung"` (Blender 4.5)
- `python3 pak.py` -> `aset/jadi`; `node build.mjs` -> `dist/`; uji browser: `node uji2.cjs` (sekitar 9 menit)

## Aturan
Rating 5 bintang = nyawa. Nabrak, telat, atau rumah kelewatan: -1. Es teh: +1. Lubang: melambat dan hilang Rp 1.000. Koin Rp 500. Ongkir + tip dari sisa waktu.
Rintangan disusun menurut titik temu dengan pemain, jadi selalu ada lajur kosong (diuji 72.000 kali cek).

## Versi kacau
Lima kejadian bergiliran acak (`KACAU` di `src/dunia.js`): emak sein kiri belok kanan, hajatan menutup 2 lajur, ayam nyebrang (ganti rugi Rp 2.000), dikejar anjing (lurus terus = digigit, Rp 3.000), hujan (jalan licin). Rata-rata kelimanya muncul dalam 55 detik. "Nyaris!" = pindah lajur mepet, bonus sampai x5.
Model barunya: `blender/kacau.py -- anjing ayam tenda` dan `blender/pemain.py -- emak`. Tanpa mata dan mulut.
Uji cepat dengan kartu grafis: `UJI=laptop GPU=1 node uji2.cjs`.

## Berkas yang tidak ikut di repo
Model asli (`aset-asli/*.glb`) dan hasil mentah Blender (`aset/mentah/`) terlalu besar. Model asli diambil dari https://github.com/PandhuWibowo/asia-3d-assets, dan hanya perlu kalau modelnya mau diubah; aset jadi sudah ada di `aset/jadi`.

## Lisensi
Kode: MIT (`LICENSE`), bebas dipakai ulang. Lisensi itu tidak berlaku untuk model, tekstur, dan huruf di bawah ini.

Model (`aset/`): "Asia 3D Assets" oleh PandhuWibowo, CC BY 4.0, diubah. Wajib dicantumkan (ada di menu "Tentang game ini"). Rinciannya di `aset-asli/CREDITS.md`.
Huruf: Baloo 2 dan Bowlby One dari Google Fonts (SIL OFL 1.1, `huruf/OFL-*.txt`). Three.js: MIT (`vendor/LICENSE`).
