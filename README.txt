ScriptLoaderGenerator - PWA
===========================

Struktur:
- index.html
- manifest.json
- service-worker.js
- offline.html
- icons/favicon-32.png
- icons/icon-192.png
- icons/icon-512.png
- icons/icon-maskable-512.png

Pemasangan:
1. Upload seluruh isi folder Script-Loader-Generator-main ke satu folder website di hosting.
2. Pastikan website dibuka melalui HTTPS (atau localhost saat pengujian).
3. Buka URL website di Chrome.
4. Untuk memeriksa manifest: Chrome DevTools > Application > Manifest.
5. Untuk memeriksa service worker: Chrome DevTools > Application > Service Workers.
6. Untuk memeriksa cache: Application > Cache Storage.
7. Uji offline dengan DevTools > Network > Offline, lalu muat ulang halaman.

Catatan:
- Notifikasi install hanya muncul bila Chrome mengirim beforeinstallprompt dan aplikasi belum terpasang.
- Pada perangkat iOS/iPadOS, notifikasi berisi petunjuk manual "Bagikan, lalu Tambah ke Layar Utama".
- Browser/perangkat yang tidak mendukung alur install tidak akan diberi tombol Install yang tidak berfungsi.
- Tidak ada tombol install permanen dan tidak ada mekanisme notifikasi pembaruan.
- Service worker menggunakan path relatif agar dapat berjalan dari root maupun subfolder hosting.
