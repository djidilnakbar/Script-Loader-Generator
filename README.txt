ScriptLoaderGenerator - PWA Install

Isi folder:
- index.html                 Website utama, notifikasi install, dan pendaftaran service worker
- manifest.json              Metadata instalasi PWA
- service-worker.js           Cache dasar dan fallback offline
- offline.html                Halaman cadangan saat koneksi tidak tersedia
- icons/favicon-32.png        Favicon website
- icons/icon-192.png          Ikon PWA 192x192
- icons/icon-512.png          Ikon PWA 512x512
- icons/icon-512-maskable.png Ikon PWA maskable 512x512

Pemasangan:
1. Ekstrak ZIP dengan struktur folder tetap.
2. Upload seluruh isi folder ke direktori website yang sama.
3. Gunakan HTTPS atau localhost.
4. Buka website menggunakan Chrome. Notifikasi install muncul jika Chrome mengirim beforeinstallprompt dan aplikasi belum terpasang. Safari/iOS menampilkan petunjuk manual.

Pemeriksaan Chrome DevTools:
1. Application > Manifest: periksa nama, warna, start URL, scope, dan ikon.
2. Application > Service Workers: periksa status activated dan scope.
3. Application > Cache Storage: periksa cache scriptloadergenerator-static-v2.
4. Network > Offline, lalu muat ulang untuk memeriksa halaman offline.
5. Uji notifikasi: biarkan hingga tertutup otomatis setelah masa tampil 2000ms; ulangi swipe ke atas, bawah, kiri, dan kanan.

Catatan:
- Situs tidak dapat memaksa Chrome mengirim beforeinstallprompt.
- Safari/iOS tidak menyediakan beforeinstallprompt; petunjuk manual ditampilkan dalam kartu notifikasi yang sama.
- Tidak ada fitur deteksi pembaruan atau tombol pembaruan.
