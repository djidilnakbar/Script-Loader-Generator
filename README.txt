ScriptLoaderGenerator - PWA

Struktur:
- index.html                       Aplikasi utama, menu Pengaturan (tiga titik) berisi satu akses Install, metadata PWA, dan pendaftaran service worker
- manifest.json                    Metadata instalasi dan referensi ikon
- service-worker.js                Cache shell statis dan fallback navigasi offline
- offline.html                     Halaman cadangan saat jaringan tidak tersedia
- icons/favicon-32.png             Favicon
- icons/icon-192.png               Ikon PWA 192x192 (purpose any)
- icons/icon-512.png               Ikon PWA 512x512 (purpose any)
- icons/icon-512-maskable.png      Ikon PWA maskable 512x512
- backup-original/                 Salinan file sumber sebelum perubahan

Pemasangan:
1. Ekstrak ZIP dengan mempertahankan struktur folder.
2. Unggah isi folder Script-Loader-Generator-main ke direktori website.
3. Sajikan website melalui HTTPS atau localhost.
4. Buka website di Chrome. Ketuk ikon tiga titik di header, lalu pilih Install. Chrome menentukan sendiri kapan beforeinstallprompt tersedia.
5. Pada iPhone/iPad Safari, pilih Install di menu Pengaturan untuk melihat petunjuk: Bagikan > Tambah ke Layar Utama.

Perilaku:
- Hanya ada satu akses Install, di menu Pengaturan (ikon tiga titik di header); tidak ada notifikasi melayang, popup otomatis, atau menu tambahan.
- Menu ditutup dengan klik/sentuh di luar menu, tombol Escape, atau mengetuk ikon tiga titik lagi. Klik Install tidak menutup menu agar status tetap terbaca.
- Jika browser mengirim beforeinstallprompt, klik Install akan memanggil prompt browser satu kali.
- Jika prompt belum tersedia, teks status menjelaskan kondisi dan persyaratan umum (HTTPS/localhost, manifest, service worker).
- Setelah appinstalled atau mode standalone terdeteksi, akses berubah menjadi status Terpasang.
- Tidak ada antarmuka pembaruan, deteksi updatefound, SKIP_WAITING, maupun reload otomatis.
- Service worker hanya menangani GET same-origin dan aset shell yang terdaftar eksplisit. Request API dan request non-GET tidak di-cache.

Pemeriksaan Chrome DevTools:
1. Buka DevTools > Application > Manifest. Pastikan nama, warna tema oranye (#f97316), start URL, dan ketiga entri ikon terbaca.
2. Buka Application > Service Workers. Pastikan service-worker.js berstatus activated.
3. Buka Application > Cache Storage. Periksa cache scriptloadergenerator-shell-v6.
4. Untuk offline, muat halaman sekali sampai service worker aktif, pilih Network > Offline, lalu muat ulang. Halaman offline.html harus tampil jika dokumen utama tidak tersedia di cache.
5. Buka menu tiga titik > Install pada browser/perangkat yang memenuhi syarat. Uji pembatalan prompt dan status setelah aplikasi benar-benar terpasang.
6. Pastikan pengujian dilakukan melalui HTTPS atau localhost.

Deteksi status terpasang (isInstalled, berlapis):
- display-mode standalone / fullscreen / minimal-ui / window-controls-overlay, navigator.standalone (iOS), referrer android-app://, getInstalledRelatedApps() (related_applications memakai URL relatif ./manifest.json yang diselesaikan browser ke domain mana pun), dan penanda localStorage pwa-installed.
- beforeinstallprompt yang menyala dianggap bukti belum terpasang dan menghapus penanda usang.

Hasil pemeriksaan paket:
- Struktur ZIP dan keberadaan semua aset precache diperiksa.
- Dimensi ikon PNG diperiksa: 32x32, 192x192, 512x512, dan 512x512 maskable.
- JSON manifest divalidasi; sintaks JS diperiksa dengan node --check.
- Uji otomatis di Chromium (Playwright, localhost) untuk menu, state Install, service worker, dan offline. Uji install nyata di perangkat tetap perlu dilakukan di deployment HTTPS.
