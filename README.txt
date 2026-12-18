ScriptLoaderGenerator — PWA

Struktur:
- index.html: aplikasi utama, metadata PWA, notifikasi install, pendaftaran service worker
- manifest.json: nama, warna, scope, mode standalone, ikon
- service-worker.js: precache aset lokal dan fallback navigasi offline
- offline.html: halaman cadangan saat jaringan tidak tersedia
- icons/favicon-32.png
- icons/icon-192.png
- icons/icon-512.png
- icons/icon-512-maskable.png

Instalasi:
1. Ekstrak folder proyek dengan struktur tetap.
2. Unggah seluruh isi Script-Loader-Generator-main ke root situs atau subfolder yang menjadi lokasi aplikasi.
3. Sajikan situs melalui HTTPS. Untuk pengembangan lokal, gunakan localhost.
4. Buka situs di Chrome.

Notifikasi:
- Chrome/Chromium hanya menampilkan notifikasi install ketika browser mengirim beforeinstallprompt dan aplikasi belum terpasang. Situs tidak dapat memaksa browser mengirim event tersebut pada setiap kunjungan.
- Safari menampilkan petunjuk manual dalam kartu yang sama. Safari tidak menyediakan beforeinstallprompt.
- Notifikasi masuk setelah halaman selesai dimuat dan jeda satu detik, lalu hitung mundur dua detik dimulai setelah animasi masuk selesai.
- Tidak ada tombol Install permanen di halaman dan tidak ada antarmuka pembaruan aplikasi.

Pemeriksaan Chrome DevTools:
1. Application > Manifest: pastikan metadata dan ikon terdeteksi.
2. Application > Service Workers: pastikan service-worker.js aktif dengan scope sesuai lokasi aplikasi.
3. Application > Cache Storage: pastikan aset lokal yang diprecache tersedia.
4. Network > Offline, lalu muat ulang setelah service worker aktif untuk menguji halaman offline.
5. Untuk menguji kartu install, gunakan profil/perangkat Chrome yang memenuhi syarat instalasi dan belum memasang aplikasi. Event beforeinstallprompt ditentukan Chrome sehingga tidak selalu tersedia pada setiap pemuatan.
6. Uji kartu tanpa disentuh, lalu ulangi dengan swipe ke atas, bawah, kiri, dan kanan.

Catatan:
- Service worker memerlukan HTTPS atau localhost.
- Cache lama dengan awalan scriptloadergenerator-static- dibersihkan saat aktivasi.
- Tidak ada deteksi atau antarmuka pembaruan khusus di dalam aplikasi.


Audit teknis:
- Arah countdown memakai transform-origin: left center, sehingga ujung kanan bergerak ke kiri.
- Mode prefers-reduced-motion menggunakan transisi masuk fade-only.
- Metadata halaman offline dibersihkan dari karakter newline literal yang tidak valid.
- Tombol Install hanya ada di kartu notifikasi; tidak ada tombol install permanen lain.
- Cache precache hanya berisi file lokal yang tersedia di arsip ini.
- Tidak ada mekanisme UI atau kode pembaruan khusus (updatefound, waiting, SKIP_WAITING, controllerchange).

Hasil pemeriksaan lokal:
- manifest.json berhasil diparse sebagai JSON.
- Dimensi dan signature PNG ikon sesuai: 192x192, 512x512, 512x512 maskable, dan favicon 32x32.
- Seluruh skrip inline index.html dan service-worker.js lulus pemeriksaan sintaks Node.js.
- Seluruh path precache diperiksa dan file terkait tersedia.
- Pemeriksaan ini bukan pengujian browser nyata. Chrome DevTools, perilaku prompt instalasi, swipe fisik empat arah, dan tampilan pada perangkat belum dijalankan di lingkungan ini.
