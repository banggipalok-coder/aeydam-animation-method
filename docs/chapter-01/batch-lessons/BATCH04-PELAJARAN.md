# Batch 04 — ECHO System v1.0 (2026-12-06)

Status: **ECHO REVIEW**, belum production-approved. Produksi HOLD.
EP01/02 dibuat terpisah; batch ini komponen SYS-001, bukan episode canon
dan bukan pengganti Batch 07 (research facility). ECHO tanpa tubuh robot.

## Isi paket
- `src/echo.mjs`: komponen SVG murni reusable — theme, registry, circular
  mark berputar dua arah, 6 state terminal (idle/boot/detected/map/warning/
  recovery), RMS voice bars 35 batang, cityMap isometrik skematik, hologram.
  Semua fragmen SVG dengan transform/frame/levels terkonfigurasi; state tak
  dikenal melempar error (fail-closed).
- `src/scene.mjs`: demo 5 shot, 600 frame, 20 dtk 30fps (lab boot →
  terminal detected → hologram map → warning → recovery), Adam rig Batch 03
  reaksi sederhana, subtitle dari data dialog, fade-out akhir.
- `assets/`: 8 SVG statis (6 state, mark, hologram) diregenerasi tes.
- `echo-registry.json`: 001=Raka, 002=Adam, snapshot 03:17, voiceCandidate
  Bian, voiceId null (belum audition/approval, jangan kunci).
- `dialogue.json` + `src/audio-data.mjs`: 5 baris eSpeak Indonesia, cue
  terukur, RMS per frame dari audio aktual. Stem WAV 48kHz stereo
  voice/music/ambience/foley/mix.
- Preview ChatGPT 540×960 adalah SVG/librsvg+FFmpeg, BUKAN Remotion.

## Verifikasi terisolasi (env -i, HOME /tmp, tanpa kredensial)
- Keamanan: 0 symlink; scripts hanya studio/render/typecheck/test; lockfile
  295 paket, 294 resolved registry.npmjs.org; satu-satunya install script
  esbuild dilewati `--ignore-scripts`; source tanpa child_process/process.env/
  fetch/eval/kredensial (regex exec/token hanya parsing SVG).
- `npm ci --ignore-scripts` 247 paket exit 0 (37 dtk).
- `npm test` PASS: 600 frame deterministik, ID unik, referensi url valid,
  shot kontinu, RMS valid, dialog tak tumpang tindih, ID subjek canon.
- `npm run typecheck` PASS.
- Render Remotion aktual `Batch04Echo` 600/600 frame exit 0, 3m04d,
  output H.264 1080×1920 30fps 600 frame, AAC 48kHz stereo, 20,011 dtk,
  2.915.235 byte. Log di `batch04/logs/`.
- SSIM vs preview diskala 540×960: All 0,993133 — bukti reproduksi
  konsisten, bukan kualitas artistik/setara referensi.

## Pelajaran teknik
- UI sistem sebagai fungsi murni frame: panel(state,frame,x,y,scale,levels)
  satu sumber kebenaran; warna state semantik (cyan normal, red warning,
  amber recovery), heading/status/bar berubah per state, bukan dekorasi acak.
- Voice bars dari RMS audio aktual jendela trailing 35 frame
  (levelsAt), bukan sinus; ganti audio = ganti RMS + cue bersamaan,
  jangan pakai RMS eSpeak untuk audio ElevenLabs baru.
- Shot = state naratif: boot→detected→map→warning→recovery menaikkan
  informasi satu beat per shot; subtitle mengikuti cue dialog terukur.
- Registry canon terkunci di kode+JSON+tes: 001 Raka tidak stabil,
  002 Adam stabil, 1 saluran pemulihan, snapshot 03:17; tes gagal bila
  ID tertukar. Jangan ungkap state/nama sebelum Bible mengizinkan (spoiler).
- Mark lingkaran dua cincin putar berlawanan = identitas ECHO tanpa tubuh;
  warning pulse border pelan (sinus periodik tepat guna), bukan flash cepat.
- cityMap isometrik prosedural = skema placeholder, bukan peta Arunika
  canon; sesuaikan dengan Batch 06. Ruangan demo set 2D sementara,
  bukan XYZ/kamera bebas (Batch 05–07).
- Adam hanya reaksi depan sederhana, tanpa manipulasi objek; progress bar
  ilustratif bukan telemetri; semua UI fiksi, bukan sistem pemulihan nyata.

## Kekurangan jujur
- Belum production-approved; font DejaVu Sans perlu dicek vs tipografi Bible.
- Voice eSpeak uji timing, bukan ElevenLabs; Bian belum audition/terkunci,
  paket Free terblokir voice library API.
- Hologram kota skematik sederhana, lingkungan lab 2D sementara, kamera
  crop/zoom panel bukan XYZ; belum integrasi scene EP05–12, glitch/wireframe
  reveal, atau interaksi karakter-terminal.
- Tes membuktikan determinisme/konsistensi, bukan kualitas visual/aksesibilitas.
