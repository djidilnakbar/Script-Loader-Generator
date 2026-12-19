ScriptLoaderGenerator - PWA

Struktur:
- index.html                       Aplikasi utama, satu akses Install di header, metadata PWA, dan pendaftaran service worker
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
4. Buka website di Chrome. Tombol Install berada di header. Chrome menentukan sendiri kapan beforeinstallprompt tersedia.
5. Pada iPhone/iPad Safari, ketuk Install untuk melihat petunjuk: Bagikan > Tambah ke Layar Utama.

Perilaku:
- Hanya ada satu akses Install di header; tidak ada notifikasi melayang, popup otomatis, atau menu tambahan.
- Jika browser mengirim beforeinstallprompt, klik Install akan memanggil prompt browser satu kali.
- Jika prompt belum tersedia, teks status menjelaskan kondisi dan persyaratan umum (HTTPS/localhost, manifest, service worker).
- Setelah appinstalled atau mode standalone terdeteksi, akses berubah menjadi status Terpasang.
- Tidak ada antarmuka pembaruan, deteksi updatefound, SKIP_WAITING, maupun reload otomatis.
- Service worker hanya menangani GET same-origin dan aset shell yang terdaftar eksplisit. Request API dan request non-GET tidak di-cache.

Pemeriksaan Chrome DevTools:
1. Buka DevTools > Application > Manifest. Pastikan nama, warna, start URL, dan ketiga entri ikon terbaca.
2. Buka Application > Service Workers. Pastikan service-worker.js berstatus activated.
3. Buka Application > Cache Storage. Periksa cache scriptloadergenerator-shell-v3.
4. Untuk offline, muat halaman sekali sampai service worker aktif, pilih Network > Offline, lalu muat ulang. Halaman offline.html harus tampil jika dokumen utama tidak tersedia di cache.
5. Klik Install pada browser/perangkat yang memenuhi syarat. Uji pembatalan prompt dan status setelah aplikasi benar-benar terpasang.
6. Pastikan pengujian dilakukan melalui HTTPS atau localhost.

Hasil pemeriksaan paket:
- Struktur ZIP dan keberadaan semua aset precache diperiksa.
- Dimensi ikon PNG diperiksa: 32x32, 192x192, 512x512, dan 512x512 maskable.
- JSON manifest divalidasi.
- Pemeriksaan sintaks JavaScript dan uji runtime/browser perlu dijalankan pada lingkungan deployment; tidak diklaim telah diuji di Chrome fisik.
