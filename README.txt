ScriptLoaderGenerator - PWA Install

Isi folder:
- index.html                 Halaman utama, PWA tags, install notice, dan service worker registration
- manifest.json              Metadata instalasi PWA
- service-worker.js           Cache dasar dan fallback offline
- offline.html                Halaman cadangan saat koneksi tidak tersedia
- icons/favicon-32.png        Favicon website asli
- icons/icon-192.png          Ikon PWA 192x192
- icons/icon-512.png          Ikon PWA 512x512
- icons/icon-512-maskable.png Ikon PWA maskable 512x512

Pemasangan:
1. Ekstrak semua isi ZIP dengan struktur folder tetap.
2. Upload seluruh isi folder ke direktori website yang sama. Jangan mengubah nama atau lokasi file.
3. Pastikan website diakses melalui HTTPS (localhost dapat digunakan untuk pengujian).
4. Buka website di Chrome. Install notice hanya muncul jika Chrome mengirim beforeinstallprompt dan aplikasi belum terpasang. Pada perangkat iOS, notice menampilkan petunjuk manual.

Pemeriksaan Chrome DevTools:
1. Buka DevTools > Application > Manifest. Pastikan nama, warna, start URL, dan ketiga ikon terbaca.
2. Buka Application > Service Workers. Pastikan service-worker.js berstatus activated dan scope sesuai direktori website.
3. Buka Application > Cache Storage. Pastikan cache scriptloadergenerator-static-v1 berisi file yang diprecache.
4. Untuk menguji offline, buka halaman sekali sampai service worker aktif, lalu pilih Network > Offline dan muat ulang. Halaman offline akan ditampilkan jika navigasi tidak tersedia.
5. Untuk menguji install notice Chrome, gunakan browser/perangkat yang memenuhi kriteria instalasi PWA sehingga event beforeinstallprompt tersedia. Biarkan notice tanpa disentuh untuk memeriksa auto-dismiss 2 detik; ulangi dengan swipe ke empat arah.

Catatan:
- PWA install prompt tidak dapat dipaksakan oleh situs. Chrome menentukan kapan beforeinstallprompt dikirim.
- Browser iOS tidak menyediakan beforeinstallprompt; karena itu hanya ditampilkan petunjuk manual.
- Service worker membutuhkan HTTPS atau localhost.
