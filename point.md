# Catatan Diskusi: ScriptLoaderGenerator (PWA Install)

Tanggal: 19 Desember 2026

## Konteks
- Proyek: Script-Loader-Generator (tema oranye, nama aplikasi ScriptLoaderGenerator).
- Tujuan: PWA dengan SATU akses Install saja, tanpa fitur perbarui sama sekali.
- File yang diunggah: Script-Loader-Generator-main__3_.zip (sudah berisi PWA iterasi sebelumnya dengan tombol Install di header dan folder backup-original).

## Temuan audit
- Belum ada menu Pengaturan maupun menu tiga titik; hanya ada tombol Install di header.
- Hanya satu elemen Install (id pwa-install-action); tidak ada duplikasi.
- Listener beforeinstallprompt sudah sinkron di head; satu variabel deferredPrompt.
- Semua file precache service worker ada; ikon 32, 192, 512, 512 maskable berukuran benar.
- Tidak ada kode updatefound, SKIP_WAITING, atau reload otomatis.

## Keputusan
- Instruksi bertentangan: aturan lokasi (tanpa menu -> tautan di header) vs langkah wajib 2 (menu Pengaturan lewat ikon tiga titik). Dipilih langkah 2 karena eksplisit dan diizinkan sebagai "menu akses ringkas yang menyatu dengan header".
- Tombol Install header dipindah ke dalam menu Pengaturan (tiga titik); tombol lama dihapus.
- Satu pemicu, satu panel, satu alur penutupan. Tutup: klik/sentuh di luar, Escape (fokus kembali ke pemicu), ketuk pemicu lagi, atau fokus keluar dari menu.
- Klik Install tidak menutup menu agar status/petunjuk tetap terbaca.
- Petunjuk manual (iOS/Safari dan browser lain) tampil sebagai teks kecil di dalam menu yang sama, tanpa modal.
- Status terpasang: baris berubah jadi "Terpasang" dengan ikon centang, memakai aria-disabled (fokus tidak hilang).

## Perubahan file
- index.html: menu tiga titik + panel Pengaturan, skrip install dirapikan, CSS lama .pwa-access dihapus, z-index header dinaikkan agar dropdown di atas tab, safe-area kiri/kanan ditambahkan, top-text flex-basis 0 agar ikon tidak turun baris di 320px.
- service-worker.js: cache v3 -> v4 (agar index.html baru ter-precache) dan penyalinan respons redirect agar offline aman di hosting dengan redirect index.html.
- README.txt: diperbarui sesuai menu baru.
- manifest.json, offline.html, ikon: tidak diubah.

## Hasil pemeriksaan yang benar-benar dijalankan
- Sintaks JS (3 skrip inline + service-worker.js) lulus (node --check). manifest.json valid. Dimensi ikon benar.
- Uji Chromium headless (Playwright) pada lebar 320, 375, 1280 lewat localhost: tidak ada scroll horizontal; panel tetap di dalam viewport dan berada di atas konten; buka/tutup lewat klik, Escape, klik luar, toggle; area sentuh pemicu 44px via pseudo-element; tanpa error konsol.
- Simulasi beforeinstallprompt: preventDefault terpanggil, prompt() dipanggil tepat sekali, klik kedua tidak memanggil ulang; status dibatalkan dan status terpasang (appinstalled) benar.
- Service worker aktif, 7 file precache sesuai, halaman tetap dimuat saat offline.

## Belum diuji (perlu dicek manual)
- Dialog install asli Chrome (beforeinstallprompt asli), perangkat iPhone/iPad Safari, dan hosting HTTPS/subfolder sungguhan.
- Halaman offline.html sebagai cadangan terakhir (index.html sudah ada di cache sehingga jalur ini tidak terpicu pada uji).

## Langkah uji manual
1. Sajikan lewat HTTPS atau localhost, buka di Chrome.
2. DevTools > Application > Manifest: nama, warna, ikon terbaca.
3. Application > Service Workers: status activated. Cache Storage: scriptloadergenerator-shell-v4.
4. Ketuk tiga titik > Install. Uji batal, lalu uji pasang.
5. Network > Offline, muat ulang: halaman tetap tampil.
6. iPhone Safari: tiga titik > Install menampilkan petunjuk Bagikan > Tambah ke Layar Utama.
