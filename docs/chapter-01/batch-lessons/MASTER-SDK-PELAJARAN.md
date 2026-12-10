# Master Production SDK v1 — Pelajaran (Batch 08 Integration)

Tanggal bedah: 2026-12-07. Izin CEO: pelajari dulu saja; perbaikan
kekakuan nanti saat produksi. Tidak ada instalasi, tes, atau render
yang dijalankan Muse pada tahap ini — semua angka tes di bawah adalah
laporan paket, bukan verifikasi eksekusi Muse. Produksi tetap HOLD.

Sumber: `workspace/user/files/AEYDAM_Universe_Master_Production_SDK_v1_40_2mj6.zip`
(80 MB) → `master-sdk/AEYDAM_Universe_Master_Production_SDK_v1/`
712 file, 167 MB, 0 symlink. Isi dominan: 239 SVG, 99 PNG, 87 MJS,
83 JSON, 51 PY, 34 WAV, 18 MP4, 5 GLB, font Lato Black + Inter
Medium/ExtraBold beserta lisensinya.

## Apa sebenarnya SDK ini

Bukan renderer baru dan bukan satu dunia hidup. SDK = konsolidasi
Batch 01–07D apa adanya di `modules/` (642 file terhitung; inventaris
paket mengklaim 654 — selisih 12 file di 07A–07D, catat sebagai
diskrepansi audit kecil) + lapisan master yang sangat tipis di `src/`
(~400 baris) + benchmark montase non-canon 18 detik 6 shot × 3 detik
540×960 yang dibangun Python/Pillow + FFmpeg, bukan Remotion.

Lapisan master:
- `timeline.mjs` — FPS 30 tunggal, validasi shot kontigu tanpa
  gap/overlap, resolve frame global → shot + frame lokal + progress.
  Ini pola local-frame yang benar dan wajib dipertahankan.
- `continuity.mjs` — CANON beku (CHR/SYS ID, subjek 001 Raka /
  002 Adam, snapshot 03:17, satu jalur pulang), reveal gate per
  rentang episode, `assertNoPrematureReveal`, validasi voice registry
  (APPROVED wajib Voice ID + approver, ID antar-role harus beda).
- `qc.mjs` — rubrik Bible 100 poin (20/15/15/10/10/10/10/5/5),
  14 fatal error mengalahkan skor, ambang rekomendasi 90.
- `production-gates.mjs` — 5 blocker (pilot, voice, render Remotion
  terverifikasi, QC, akun) → HOLD; transisi state episode hanya
  maju satu langkah, REVISION/HOLD dari mana saja.
- `episode-orchestrator.mjs` — preflight benchmark + validasi
  kelengkapan field record episode. Hanya cek keberadaan field,
  belum orkestrasi produksi sungguhan.
- Registri: character-canon (Raka/Nara masih VISUAL_REVIEW),
  continuity-ledger (aturan tiga waktu, jendela reveal, risiko),
  location-index LOC-001–011 dengan pengakuan jujur koordinat antar
  modul masih konektor logis, bukan dunia walkable kontinu,
  voice-registry 5 role `voice_id: null` PENDING_AUDITION.
- Skema JSON: episode, shot, voice-cue, qc-score. Shot schema masih
  berorientasi aset klip + metadata HUD, belum skema penyutradaraan
  07C (kamera/fokus/cahaya/efek) — gabungkan saat produksi.

## Adapter Remotion — jujur soal batasnya

`src/remotion/` hanya memutar 6 klip latar pra-render 540×960
(upscale 2× ke komposisi 1080×1920) lewat `Sequence` per shot
(frame lokal benar), HUD React hasil port 07D, dan dua stem audio
eSpeak + musik loop. Tidak ada rig hidup, dunia XYZ, atau lighting
07A–07C di dalam Remotion; 07A–07C tetap modul Python CPU terpisah.
Paket sendiri menyatakan render Remotion NOT RUN dan typecheck penuh
NOT RUN (baru parse sintaks TSX 5 file). Jangan pernah menyebut
benchmark 18 detik ini render Remotion.

Yang bagus dari port HUD React-nya: token slot kata `width_px`
pra-ukur dipertahankan persis (highlight menebal tanpa menggeser),
subtitle tetap di (540,1500), header rata tengah, font di-embed via
staticFile. Yang lemah: ukuran judul tetap 82px (07D Python adaptif
79→45 agar muat 930 — judul panjang akan meluber), tidak ada
pembeda pembicara, header persisten penuh tiap shot.

## Provenans 6 shot benchmark (kenapa terasa kaku)

1. Kota malam: 3 detik pertama preview CPU 07C, upscale 288→540.
2. Rumah: frame SVG Batch 05 #330–419.
3. Akting: panggung custom baru di `tools/render_scene_frames.mjs`
   memakai rig Batch 03 — sumber kekakuan utama, dibedah di bawah.
4. ECHO: frame SVG Batch 04 #228–317, caption lama distrip regex.
5. Fasilitas: frame SVG Batch 07 #360–449.
6. Kota hidup: potongan preview Batch 06 yang sudah ada, tag lama
   ditutup blok warna (band gelap bawah terlihat di contact sheet).

Kekakuan terdiagnosis dari kode, bukan kesan:
- Shot akting: kedua aktor `view:'front'` terus, kaki terpaku,
  `shift` dan `look` konstan, mulut diam (`speech:false`, narator
  off-screen), tangan satu pose statis per orang. Satu-satunya
  gestur: envelope `wave` naik-turun sekali; kepala/badan driver
  monoton `mix(a,b,ease(f/89))` selama 3 detik penuh — gerak
  meluncur tanpa beat, antisipasi, atau settle per frasa.
- Ekspresi berganti pop di ambang t (0,32/0,72) tanpa blend;
  kedip hanya 2× per orang terjadwal tetap.
- Kamera akting = scale 1→1,025 di titik tengah (zoom gambar),
  bukan dolly dunia; latar statis kecuali garis layar modulo
  berkedip dan glow `sin²`.
- Semua shot dipotong keras tiap 3,0 detik persis, tanpa transisi,
  tanpa variasi durasi mengikuti beat; judul HUD masuk ulang tiap
  shot sehingga ritme terasa metronom presentasi, bukan adegan.
- Gaya/resolusi antar shot tidak seragam (3D CPU malam vs SVG datar
  siang), karakter kecil di shot rumah/fasilitas/kota, subtitle
  menimpa tangan/kaki aktor dan voice-bar ECHO, band krem header
  memakan ~23% tinggi frame di semua shot.
- Audio: eSpeak 190 wpm satu narator untuk semua, musik loop 16%
  tanpa ducking per frasa dialog (belum ada dialog sama sekali).

## Keamanan statis (tanpa eksekusi)

0 symlink; lockfile 294 paket semua registry.npmjs.org, 1 install
script (esbuild, pola lama — lewati dengan --ignore-scripts saat
nanti diizinkan); `src/` bersih dari exec/env/fetch/eval/kredensial;
`tools/build_master_preview.py` memakai subprocess hanya untuk
ffmpeg/node lokal dan env hanya untuk path font. Satu ZIP bersarang
di modul 07D (upstream 07C). Tidak ada API key/Voice ID di paket.

## Rencana perbaikan saat produksi (keputusan CEO: nanti)

1. Ganti klip pra-render dengan scene hidup per shot di satu
   runtime (Remotion + rig SVG / port GPU 07A–07C); latar native
   1080×1920, bukan upscale 540/288.
2. Akting per beat dialog: pose-to-pose dengan antisipasi–aksi–
   settle mengikuti frasa audio final, eye-lead sebelum kepala,
   listener reaction, ganti sudut pandang (front/¾/side dari
   turnaround Batch 01–02), tangan berganti pose mengikuti gestur,
   ekspresi di-blend 4–6 frame, kedip mengikuti jeda bicara.
3. Kamera 07C sungguhan: jalur eye/target Bezier dunia, rack focus
   berjangkar entitas, durasi shot mengikuti beat bukan 3 detik
   seragam, transisi bermotivasi (cut on action / dip selektif).
4. HUD: judul adaptif seperti 07D Python, keputusan CEO soal header
   persisten vs menyusut setelah 2–3 detik, pembeda pembicara,
   kosongkan zona subtitle (540,1500) saat komposisi shot.
5. Audio ElevenLabs per karakter + alignment kata/fonem; musik
   ducking dari stem dialog; foley mengikuti event visual.
6. Samakan grading antar lokasi per arc Bible; jendela menyala
   per state cerita (kosong ≈0–0,1), bukan warisan 68%.
7. Verifikasi selalu render aktual di runtime Muse + contact
   sheet dari MP4 final + QC rubrik/fatal gate SDK ini.

Status: INTEGRATION_REVIEW / PRODUCTION_HOLD. Benchmark bukan EP01,
bukan pilot, tidak untuk dipublikasikan. Gate yang belum lulus:
pilot ACC CEO, voice lock 5 role, render Remotion terverifikasi,
QC ≥90 tanpa fatal, akun publikasi.
