# Batch 06 — Arunika City Environment v1 (2026-12-06)

Status: CITY REVIEW, belum production-approved. Produksi HOLD, EP01/02 menunggu ACC CEO.

## Verifikasi aktual (izin CEO setelah pemberitahuan keamanan)
- Instalasi terisolasi tanpa kredensial: `npm ci --ignore-scripts` 247 paket, exit 0, 51 detik. Lockfile hanya registry.npmjs.org, install script esbuild dilewati.
- `npm test` PASS: 540 frame deterministik, ID/referensi SVG valid, 48 kombinasi mode-shot-populasi, FOV tetap 48°, 90 frame kamera matched empty/alive, empty tanpa pejalan latar, alive 7 pejalan + 2 mobil bergerak, rute 90 frame, pintu market selaras, translasi koordinat residential benar, 17 bangunan.
- `npm run typecheck` PASS.
- Render Remotion aktual: 540/540 frame, 1m34d, output H.264 1080×1920 30fps, 18,005 detik, AAC 48kHz stereo, 4.154.752 byte. Browser cache versi sama dari Batch 02 dipakai (unduhan SSL proxy bermasalah sebelumnya), kode tidak diubah. Render pertama gagal ENOSPC karena /tmp penuh cache lama; cache dibersihkan dan TMPDIR diarahkan ke folder project.
- SSIM vs preview ChatGPT (diskala 540×960): All 0,993780. Bukti reproduksi konsisten, bukan kualitas artistik.
- Log: batch06/AEYDAM_Batch06_Arunika_City_v1/logs/{npm-ci,test,typecheck,render}.log; output out/batch06.mp4 + out/contact-render.jpg.

## Isi
- 17 blok bangunan (toko, Arunika Mart, apotek, kantor), dua jalan bersilangan, marka, zebra cross, trotoar, lampu, halte, taman kecil, pohon, properti jalan.
- Arunika Mart eksterior dan interior cutaway footprint sama; interior rak, cold display, kasir, cermin keamanan placeholder statis.
- Mode empty: tanpa pejalan latar dan mobil bergerak, kendaraan parkir dan Adam opsional. Mode alive: 7 instance dari 4 desain crowd Batch 01 + 2 mobil jalur pendek.
- Palet pagi/siang/sore/malam. Kamera FOV tetap 48°, posisi+target per shot; perbandingan empty/alive kamera dan fase identik (shot contrast kamera diam persis sama).
- Sumbu XYZ meter, +Y up. Translasi ke Batch 05 [48,0,10]; konektor kota [-48,0,0] memetakan jalan residential [0,0,10]. Link logis saja, belum perjalanan kamera kontinu antar-paket.
- Registry footprint/anchor/rute/shot; peta SVG dari data yang sama, referensi integrasi peta ECHO nanti, belum hologram terintegrasi.
- 6 shot × 3 detik: overview, junction, fasad market, interior, empty, alive. Audio ambience/foley/musik sintetis, tanpa dialog.

## Pelajaran teknik
- Shot sebagai data: tabel shots (id, label, loc, start/end, kamera a→b, target ta→tb, mode) dan `cameraAt(frame)` menginterpolasi posisi+target dengan ease per shot; FOV tidak berubah, ukuran berubah karena kamera bergerak.
- Kontras empty/alive yang jujur: kamera, fase, dan posisi Adam identik, hanya populasi yang berganti — perbedaan kota kosong vs hidup terbaca sebagai sebab-akibat, bukan trik framing. Ini pola untuk EP01 vs EP12.
- Populasi fungsi murni frame: rute pejalan (x, z, dx, speed, phase) dan mobil modulo jalur; deterministik dan bisa dites (empty benar-benar kosong dibuktikan tes).
- Satu registry koordinat untuk bangunan/anchor/rute/shot; peta, scene, dan tes membaca sumber yang sama sehingga tidak drift.
- Interior cutaway footprint sama dengan eksterior menjaga kontinuitas ruang walau belum traversable.
- Overlay lab (label lokasi/waktu) terpisah dari scene dan bisa dimatikan; jangan bawa overlay ke episode final.

## Kekurangan jujur
- Satu distrik prototipe, bukan kota lengkap. Depth sorting bangunan dan fasad planar affine aproksimasi; tanpa mesh, depth buffer, perspective texture warp penuh, collision, atau simulasi lalu lintas.
- Pejalan billboard side-gait jalur predefined, tanpa crowd navigation; jendela kendaraan stylized tanpa animasi pengemudi.
- Lampu jalan berubah visual, bukan traffic controller tervalidasi.
- Cermin market placeholder statis, belum bisa reveal pantulan EP04.
- Interior cutaway tanpa jalan kontinu menembus pintu eksterior.
- Fasad/bangunan stylized sederhana; detail dan naturalisme perlu naik sebelum episode final. Pencahayaan berbasis palet, bukan simulasi fisik.
- Belum integrasi ElevenLabs di batch ini. Lanjut Batch 07 Research Facility bila CEO setuju.
