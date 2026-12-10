# Batch 03 — Character Acting & Interaction: Pelajaran

Status: prototype/review, produksi HOLD. Latihan akting non-canon 24 detik, bukan EP01, bukan perubahan Bible. Skenario jam ponsel hanya prop uji; aturan canon jam pasif 03.17 vs waktu sesi ponsel tetap.

## Verifikasi aktual (2026-12-06)
- ZIP 32 file, 0 symlink. Scripts hanya studio/render/typecheck/test. Lockfile semua registry.npmjs.org, 1 install script esbuild dilewati.
- Source tanpa child_process/process.env/fetch/eval/kredensial (exec hanya RegExp).
- Instalasi terisolasi env -i tanpa kredensial: npm ci --ignore-scripts exit 0.
- npm test PASS: 720 frame, 2 aktor, 1440 actor-frame, 8 shot, 6 dialog, phone 720 frame, maxFootError 2,5e-13, deterministik, ID SVG unik, dialog tidak tumpang tindih.
- Typecheck PASS.
- Render Remotion aktual 720/720 frame, 2m12d, 1080x1920 30fps 24,000 detik AAC. Unduhan Chrome Headless Shell gagal SSL proxy; diatasi cache browser versi sama dari Batch02, kode tidak diubah.
- SSIM vs preview ChatGPT diskala: All 0,992841. Bukti reproduksi konsisten, bukan kualitas artistik.

## Teknik akting yang dipelajari
- Satu sumber dialog: dialogue.json 6 baris Adam-Raka soal jam 03:17; activeLine(frame) menentukan pembicara per frame, pendengar bereaksi tanpa lip-sync palsu.
- Cue viseme dari timestamp fonem eSpeak aktual per baris, REST di awal/akhir, dipotong di akhir baris. Produksi wajib ElevenLabs + alignment audio final.
- Event envelope bertujuan: phone raise, point, notice, alarm, stop, react, nod, talk — masing-masing masuk/keluar dengan cue, bukan sinus tubuh.
- Track kepala/badan authored per aktor (keyframe derajat), eye-lead lewat look offset + tilt, ekspresi berganti per beat cerita, blink terjadwal per aktor berbeda.
- Gestur tangan threshold envelope: point/open_palm/relaxed/hold_phone; ponsel di tangan Raka sejak frame pertama, tidak ada teleport pickup; foreground layer tangan kanan.
- Kaki tertanam plantFeet, shift berat badan kecil saat alarm, secondary motion dari driver kepala/badan yang sama.
- Delapan shot: two-shot, medium Adam, medium Raka, two-shot, terminal insert, reaksi Raka, reaksi Adam, two-shot finale. Kamera 2D crop/scale + push-in 3,5% per shot — bukan XYZ/depth.
- Terminal menyala cue frame 445-460 sebagai beat misteri; subtitle per baris aktif dengan nama pembicara berwarna.
- Audio stem terpisah voice/music/foley/ambience/mix 48kHz; eSpeak pitch/rate berbeda per tokoh hanya uji timing.

## Kekurangan jujur
- Wajah/tangan hanya tampak depan; gaze offset iris + tilt, bukan yaw kepala/eye targeting penuh.
- Satu stance berdiri; interaksi pegang/angkat ponsel + menunjuk, belum serah objek/grasp physics.
- Kamera 2D, tanpa depth buffer/over-shoulder 3D; panggung lab sementara, bukan aset Arunika final.
- Sebagian perubahan gerak/ekspresi stepped, perlu review visual CEO.
- Audio eSpeak sementara, bukan ElevenLabs; voice belum terkunci.
