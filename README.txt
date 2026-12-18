ScriptLoaderGenerator - PWA Install

Struktur:
- index.html                 Aplikasi utama, metadata PWA, notifikasi install, dan pendaftaran service worker
- manifest.json              Metadata instalasi dan referensi ikon
- service-worker.js          Cache shell dan fallback navigasi offline
- offline.html               Halaman cadangan saat jaringan tidak tersedia
- icons/favicon-32.png       Favicon
- icons/icon-192.png         Ikon PWA 192x192 (purpose any)
- icons/icon-512.png         Ikon PWA 512x512 (purpose any)
- icons/icon-512-maskable.png Ikon PWA maskable 512x512

Pemasangan:
1. Ekstrak ZIP dengan mempertahankan struktur folder.
2. Unggah seluruh isi folder Script-Loader-Generator-main ke satu direktori website.
3. Sajikan website melalui HTTPS atau localhost.
4. Buka website di Chrome. Chrome sendiri menentukan apakah beforeinstallprompt tersedia; situs tidak dapat memaksakan prompt instalasi.
5. Di iPhone/iPad, kartu hanya berisi petunjuk manual karena Safari tidak menyediakan beforeinstallprompt.

Perilaku notifikasi:
- Ditampilkan maksimal sekali per pemuatan halaman.
- Untuk Chrome, menunggu beforeinstallprompt dan tampil satu detik setelah halaman selesai dimuat; jika event datang lebih lambat, kartu tampil saat event diterima.
- Kartu otomatis ditutup setelah 2.000 ms sejak animasi masuk selesai.
- Swipe ke atas, bawah, kiri, atau kanan menutup kartu lebih awal.
- Tidak ada penyimpanan status kemunculan dan tidak ada antarmuka pembaruan aplikasi.

Pemeriksaan Chrome DevTools:
1. Buka DevTools > Application > Manifest. Pastikan nama, warna, start URL, dan ikon terbaca.
2. Buka Application > Service Workers. Pastikan service-worker.js terdaftar dan berstatus activated.
3. Buka Application > Cache Storage. Periksa cache scriptloadergenerator-shell-v2.
4. Untuk offline, muat halaman sekali sampai service worker aktif, pilih Network > Offline, lalu muat ulang.
5. Untuk install notice, gunakan profil/perangkat Chrome yang memenuhi syarat instalasi. Uji sekali tanpa menyentuh kartu, lalu muat ulang dan uji swipe ke empat arah.
6. Pastikan pengujian dilakukan pada HTTPS atau localhost. Browser dapat menahan beforeinstallprompt jika kriteria instalasi belum terpenuhi.

Catatan QA:
- Pemeriksaan sintaks JavaScript dan validitas JSON dilakukan pada paket ini.
- Pengujian runtime Chrome, tampilan fisik pada perangkat, dan pemunculan beforeinstallprompt perlu diverifikasi pada domain/perangkat tujuan; kondisi tersebut tidak dapat dibuktikan hanya dari pemeriksaan file.
