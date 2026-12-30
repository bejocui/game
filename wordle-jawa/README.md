# Izzadle — Wordle Jawa — Tembung Saben Dina

Game tebak kata Bahasa Jawa dengan pilihan kosakata Ngoko dan Krama.

## Fitur
- Daily Word (kata harian) dan Unlimited.
- 5 huruf, 6 kesempatan.
- Keyboard fisik dan virtual.
- Petunjuk warna ala Wordle.
- Arti kata dan ragam bahasa setelah permainan selesai.
- Statistik harian disimpan di browser.
- Tampilan responsif untuk desktop dan ponsel.

## Menjalankan lokal
Buka `index.html` langsung di browser atau jalankan static server:
`python3 -m http.server 8000`

## Deploy ke Vercel
Import repository GitHub, pilih Root Directory `wordle-jawa`, Framework Preset: Other, Build Command kosong, Output Directory `.`.

## Sumber kosakata dan atribusi
KBJI (Kamus Bahasa Jawa–Indonesia), Balai Bahasa Provinsi Daerah Istimewa Yogyakarta:
https://kbji.kemendikdasmen.go.id/

Daftar pada versi awal ini merupakan pilihan kosakata kurasi untuk gameplay, bukan salinan atau ekspor basis data KBJI. Integrasi API resmi KBJI memerlukan API key/akses mitra dari pengelola. Untuk memperluas daftar atau mengklaim validasi resmi, cocokkan setiap lema dan makna melalui KBJI dan ikuti ketentuan pemanfaatan datanya.

## Catatan linguistik
Ragam Ngoko/Krama pada daftar awal bersifat label pembelajaran sederhana dan perlu ditinjau penutur/ahli bahasa Jawa sebelum digunakan sebagai materi pembelajaran formal.
