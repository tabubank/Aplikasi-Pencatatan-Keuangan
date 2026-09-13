# tabubank — Paket PWA (v183: urutan kartu adaptif)

## Isi folder

```
index.html          ← tabubank v183 + lapisan PWA
manifest.json       ← identitas aplikasi (nama, warna, ikon, jalan pintas)
sw.js               ← service worker (offline + pembaruan otomatis)
icons/
  icon-192.png        ikon utama (purpose: any)
  icon-512.png        ikon utama besar
  maskable-192.png    ikon adaptif Android (latar putih, logo di zona aman)
  maskable-512.png
  apple-touch-icon.png  180×180 untuk iPhone/iPad
  icon-96.png         ikon jalan pintas
  favicon-32.png
```

Semua ikon dibuat dari logo yang kamu kirim. Latar putih di sekitar logo sudah
dibuat transparan dan digantikan kotak putih sudut membulat, jadi ikonnya rapi
baik di layar utama terang maupun gelap.

## Cara pakai

**Wajib:** taruh SEMUA file di satu folder yang sama, lalu buka lewat
**https://** (atau `http://localhost` saat uji coba).
Service worker **tidak jalan** kalau file dibuka langsung lewat `file://`
atau dari pratinjau WhatsApp/file manager.

Contoh hosting gratis yang cocok: Netlify (drag & drop folder), Cloudflare
Pages, Vercel, atau GitHub Pages.

Bisa di root (`domainmu.com/`) maupun subfolder (`domainmu.com/tabubank/`) —
semua path sudah relatif, tidak perlu diubah.

Uji cepat di komputer:

```bash
cd folder-ini
python3 -m http.server 8000
# buka http://localhost:8000
```

## Yang didapat pengguna

- **Bisa dipasang.** Android/Chrome desktop: muncul bilah hijau "Pasang
  tabubank" setelah 2,5 detik. iPhone: muncul panduan "Bagikan → Add to Home
  Screen" (iOS memang tidak mengizinkan tombol pasang otomatis).
  Bilah bisa ditutup, dan tidak muncul lagi selama 14 hari.
- **Jalan offline.** Sudah diuji: matikan internet, muat ulang, aplikasi tetap
  terbuka penuh. Datamu memang sudah lokal di `localStorage`, jadi cocok.
- **Tampil seperti aplikasi.** Tanpa address bar, status bar hijau `#0B5D47`,
  layar splash pakai warna mint `#F3F6F2`.
- **Jalan pintas.** Tekan-tahan ikon di layar utama → Catat transaksi /
  Dompetku / Laporan keuangan.
- **Pembaruan otomatis.** Setiap kali kamu unggah `index.html` versi baru,
  pengguna dapat bilah "Versi baru siap ✨ → Muat ulang".

## Kalau kamu update aplikasinya nanti

1. Timpa `index.html` dengan versi barumu (jangan lupa blok PWA di `<head>`
   dan sebelum `</body>` ikut terbawa).
2. Naikkan `VERSI` di baris atas `sw.js`, misal `"v181"` → `"v182"`.
   Ini yang memaksa cache lama dibuang dan pengguna dapat notifikasi
   "Versi baru siap".

## Catatan jujur

- Google Fonts (Plus Jakarta Sans & Inter) di-cache saat pertama kali online.
  Kalau pengguna langsung offline di kunjungan pertama, font-nya sementara
  jatuh ke font sistem sampai dia online sekali.
- iOS baru menyimpan data PWA dengan awet setelah aplikasi dipasang ke layar
  utama. Kalau cuma dibuka di tab Safari, data bisa dibersihkan Safari setelah
  lama tidak dipakai.
- Sekarang klaim "bisa dipasang" dan "jalan tanpa internet" di landing page
  sudah benar-benar akurat secara teknis.
