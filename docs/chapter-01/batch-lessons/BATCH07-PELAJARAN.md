# Batch 07 — Research Facility v1 (2026-12-06)

Status: FACILITY REVIEW, belum production-approved. Produksi HOLD, EP01/02 menunggu ACC CEO, tidak diupload.

## Verifikasi aktual (izin CEO)
- ZIP 53 file, 0 symlink. Lockfile 295 paket, 294 resolved registry.npmjs.org, satu-satunya install script esbuild dilewati. Source tanpa child_process/process.env/fetch/eval/kredensial (temuan "tokens" hanya parser SVG path).
- Instalasi terisolasi tanpa kredensial: `npm ci --ignore-scripts` 247 paket, exit 0, 52 detik. Dua percobaan pertama gagal SELF_SIGNED_CERT_IN_CHAIN karena NODE_EXTRA_CA_CERTS/SSL_CERT_FILE belum diteruskan ke environment terisolasi; setelah CA diteruskan berhasil. Pelajaran: environment terisolasi wajib membawa proxy + CA, bukan hanya proxy.
- `npm test` PASS: 720 frame deterministik, 48 variasi cahaya/state, FOV tetap 48°, 6 zona, 17 blok Arunika, 3 cue suara, 25.200 sampel amplitudo.
- `npm run typecheck` PASS.
- Render Remotion aktual: 720/720 frame, 2m17d, output H.264 1080×1920 30fps, 24,000 detik, AAC 48kHz stereo, 5.922.535 byte. Browser cache versi sama dari Batch 02 dipakai, kode tidak diubah.
- SSIM vs preview ChatGPT (diskala 540×960): All 0,992849. Bukti reproduksi konsisten, bukan kualitas artistik.
- Log: batch07/AEYDAM_Batch07_Research_Facility_v1/logs/{npm-ci,test,typecheck,render}.log; output out/batch07.mp4 + out/contact-render.jpg.

## Isi
- Enam zona cutaway EP06–12: eksterior Research Center LOC-007, Laboratorium Adam LOC-008, koridor B1 LOC-009, pusat data LOC-009-DATA, ruang inti LOC-010, ruang pemulihan LOC-011. Ground Y=0, B1 Y=-4.
- 6 shot × 4 detik, kamera posisi+target FOV tetap 48°, shot sebagai data (a→b, ta→tb, cahaya) sama pola Batch 06.
- Panel ECHO Batch 04 diadaptasi ke footprint Arunika Batch 06 (17 bangunan) untuk peta hologram pusat data; jalan peta skematik.
- Registry facility-registry.json: origin zona, anchor konektor/pintu/tangga, ID subjek 001 Raka/002 Adam, snapshot 03:17, translasi kota [0,0,-55] cocok researchConnector Batch 06. Link logis, belum geometri tangga/jalan kontinu.
- State inti warning→recovery berganti frame 510; subtitle ECHO tetap tampil dari cue audio walau overlay dimatikan.
- Audio eSpeak uji timing 3 baris ECHO + stem ambience/music/foley; Bian kandidat saja, belum audition/terkunci, produksi tetap ElevenLabs resmi.
- Aktor billboard depan idle (Adam/Raka/Nara per zona), contact shadow, blink/look authored.

## Pelajaran teknik
- Zona sebagai origin lokal: satu renderer dunia, tiap ruangan dibangun di koordinat lokal lalu digeser origin registry; kamera shot ditambah origin yang sama sehingga shot dan ruangan tidak drift.
- Registry satu sumber untuk origin/anchor/shot/subjek; peta, scene, dan tes membaca data sama.
- Spoiler management: demo ini sengaja mengungkap ECHO/subjek; jangan pakai shot/labelnya untuk episode awal sebelum pengungkapan canon (EP06–09 bertahap).
- Subtitle dari cue audio terpisah dari overlay lab; overlay bisa dimatikan untuk episode final tanpa kehilangan dialog.
- State mesin (warning/recovery) sebagai parameter scene, bukan gambar berbeda; satu informasi per beat.

## Kekurangan jujur
- Cutaway tanpa geometri kontinu antar-zona; tangga hanya anchor, belum mesh/jalan menembus pintu.
- Painter sorting SVG tanpa z-buffer/fisika; permukaan layar aproksimasi affine di layer khusus, oklusi sudut kamera baru harus diperiksa.
- Karakter billboard depan idle saja, belum interaksi properti/serah objek di fasilitas.
- Pod pemulihan tanpa animasi buka/pasien di dalam; mekanisme inti konseptual.
- Eksterior dan furnitur geometri blok stylized sederhana, detail perlu naik sebelum pilot/episode final.
- Voice eSpeak uji timing, bukan ElevenLabs; keputusan aset provisional menunggu persetujuan. Lanjut Batch 08 Final Integration & Benchmark bila CEO setuju.
