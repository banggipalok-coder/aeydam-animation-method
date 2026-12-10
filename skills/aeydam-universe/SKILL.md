---
name: aeydam_universe
description: AEYDAM Universe — serial animasi orisinal bersambung 3–4 episode berkualitas/hari, karakter tetap Adam jas lab, dialog/konflik/humor/misteri/cliffhanger, hybrid 2D/3D Remotion, kontinuitas antarepisode, QC dan persediaan 8–12 episode. Pakai saat merancang/menilai episode AEYDAM; benchmark ChatGPT bahan belajar, bukan template.
---

# AEYDAM Universe — standar serial

Keputusan CEO 2026-12-06: arah konten berubah dari 10 video/hari menjadi
3–4 episode berkualitas/hari. Konsepnya serial orisinal bersambung dengan karakter
tetap, dialog, konflik, humor, misteri, plot twist, dan cliffhanger.
Kacaurus hanya referensi storytelling; jangan tiru karakter, desain blocky, atau
jalan ceritanya. Benchmark “Paket dari Besok” bahan pembelajaran, bukan template
permanen. Produksi massal dan perubahan sistem lama menunggu arsitektur disepakati CEO.

Baca juga `aeydam-character-adam`, `aeydam-cinematic-benchmark`,
`motion-graphics-by-nalarka`, dan `animation_render_truth_gate`.
Evaluasi lengkap: `~/workspace/aeydam-story-benchmark/EVALUASI-AEYDAM-UNIVERSE.md`.
Project contoh terverifikasi: `~/workspace/aeydam-story-benchmark/project/`.

## Bukti benchmark

Story Benchmark v1: 30 detik, 900 frame, tujuh shot, dua karakter, satu lab,
dialog tujuh baris, insert tanggal/jam, kotak berengsel, ketukan dan bayangan pintu.
Instalasi terisolasi `npm ci --ignore-scripts` 247 paket, tes dan typecheck lulus,
render Remotion aktual 1080×1920 30 fps 900 frame dalam 188 detik, AAC stereo 48 kHz.
SSIM vs preview diskala 0,975917 hanya bukti reproduksi, bukan kualitas artistik.

## Penulisan episode

- Satu episode punya hook cepat, konflik jelas, eskalasi satu informasi per beat,
  reaksi karakter, dan cliffhanger/pertanyaan spesifik untuk episode berikutnya.
- Properti, insert, jeda, dan suara membawa informasi; dialog tidak menjelaskan
  semua hal. Humor lahir dari karakter/situasi, bukan tempelan meme.
- Karakter tetap dengan sifat, hubungan, suara, dan perubahan status yang dicatat.
  Lokasi/properti penting dan fakta cerita konsisten antarepisode.
- Tulis cerita, lingkungan, pendukung, dan adegan baru secara kreatif. Jangan
  mengganti teks pada benchmark atau menyalin referensi.

## Penyutradaraan

- Shot list eksplisit dengan fungsi naratif: establishing/two-shot, insert bukti,
  reaksi pendengar, medium shot aksi, close-up objek, reaksi, cliffhanger.
- Pakai ulang lokasi dengan ukuran shot/kamera berbeda; jaga arah layar dan
  kontinuitas ruang. Kamera XYZ posisi+target, progres cue lokal per shot.
- Karakter billboard berig di titik tanah dunia; akting cue/track bertujuan,
  eye-line, blink, ekspresi, gestur, weight shift, secondary motion.
- Pembicara/pendengar bergantian. Pendengar bereaksi tertahan, tidak membeku dan
  tidak mencuri fokus.
- Interaksi objek harus direncanakan kontak dan statusnya. Sprite terstaging bukan
  bukti pengambilan fisik; nyatakan batasnya dan perbaiki untuk produksi.

## Dialog dan audio

- Dialog sebagai data: pembicara, mulai, durasi aktual, teks, event fonem.
- eSpeak hanya uji timing. Produksi memakai ElevenLabs resmi dan suara karakter
  yang disetujui CEO; alignment viseme dari audio final, penutupan M/B/P dijaga.
- Stem voice/music/foley/ambience/mix, pan pembicara, ducking dari suara,
  foley mengikuti event visual, subtitle ruang layar mengikuti dialog.

## Sistem produksi yang dituju

- Series bible, skema episode/shot, registri karakter/lokasi/properti/kontinuitas.
- Antrean konsep → naskah → shot list → aset → audio → animasi → QC → siap →
  terjadwal → terbit → dianalisis. Persediaan 8–12 episode.
- QC teknis, visual, animasi, cerita, audio, hak/keamanan sebelum publikasi.
- Upload otomatis hanya setelah QC lulus dan otorisasi akun/platform berlaku.
- Analitik memakai metrik aktual untuk mengembangkan cerita, tanpa mengorbankan
  kontinuitas atau meniru tren.
- Render 30 detik sekitar 3,1 menit; bottleneck adalah penulisan, aset, akting,
  suara, dan QC. Volume mengikuti kualitas, bukan sebaliknya.

## Batasan yang belum terbukti

Raka masih varian prototipe rig Adam, belum master pendukung final. Karakter
tampak depan billboard, belum over-the-shoulder/putaran kontinu/berjalan dalam
shot cerita. Lingkungan geometri sederhana, oklusi layer bukan depth buffer,
kontak tangan-properti belum presisi, suara final dan sistem kontinuitas/QC/
publikasi/analitik belum dibangun. Jangan klaim production-ready dari benchmark.

## Batch 01 Character Visual v1 (2026-12-06)
Lihat ~/workspace/aeydam-universe-ch01/BATCH01-PELAJARAN.md. Raka/Nara + 4 crowd non-canon, VISUAL_REVIEW belum approved. Canvas 410x810, 4 sudut, 12 ekspresi depan. Rig/animasi Batch02, jangan pakai produksi sebelum CEO approve.

## Batch 02 Character Rig & Animation v1 (2026-12-06)
Lihat ~/workspace/aeydam-universe-ch01/BATCH02-PELAJARAN.md. ANIMATION_REVIEW belum approved, produksi HOLD. Rig bersama 7 karakter (Adam+Raka/Nara/crowd), 4 sudut, 12 gestur, 10 viseme, 8 klip walk/run/sit/talk/point/think/surprise/object terverifikasi test/typecheck/render Remotion 870 frame. Pose fungsi murni frame lokal track/anticipation/eye-lead/settle, gait stance diam ruang dunia + IK tulang artwork, attachment FK tangan, secondary lag frame-pure. Ekspresi/tangan/viseme depan saja; belum multikarakter/serah objek/lighting scene (Batch 03).

## Batch 03 — Acting & Interaction (2026-12-06)
Latihan non-canon 24d Adam-Raka 03:17 terverifikasi render Remotion 720 frame. Pelajaran: activeLine per frame menentukan pembicara, pendengar bereaksi tanpa lip-sync palsu; viseme dari timestamp fonem audio aktual; event envelope bertujuan (phone/point/notice/alarm/stop/react/nod/talk) bukan sinus; track kepala/badan authored, eye-lead, ekspresi per beat, blink beda per aktor; objek di tangan sejak frame pertama anti-teleport; 8 shot two-shot/medium/insert/reaksi/finale. Batasan: depan saja, gaze offset, kamera 2D crop, stance tunggal, eSpeak uji timing. Detail: ~/workspace/aeydam-universe-ch01/BATCH03-PELAJARAN.md. Produksi HOLD.

## Batch 04 — ECHO System (2026-12-06)
SYS-001 UI reusable terverifikasi render Remotion 600 frame. Detail: ~/workspace/aeydam-universe-ch01/BATCH04-PELAJARAN.md. Panel SVG murni 6 state (idle/boot/detected/map/warning/recovery), warna semantik cyan/red/amber, voice bars RMS audio aktual jendela 35 frame (bukan sinus; ganti audio wajib ganti RMS+cue), registry canon 001 Raka tidak stabil/002 Adam stabil/1 saluran/snapshot 03:17 dikunci tes, mark lingkaran identitas tanpa tubuh, shot=state naratif satu informasi per beat. Batasan: eSpeak uji timing (Bian belum audition/terkunci), hologram kota skema placeholder bukan peta Arunika, lab 2D sementara bukan XYZ, Adam reaksi depan saja. ECHO REVIEW, produksi HOLD.

## Batch 05 — Residential Environment (2026-12-06)
Detail: ~/workspace/aeydam-universe-ch01/BATCH05-PELAJARAN.md. Lima builder LOC-001/002/003 satu denah/koordinat dunia (pintu x=2.65, jalan z=10, snapshot 03:17), renderer perspektif CPU SVG FOV 48°, 4 preset cahaya, benchmark 600 frame 5 shot handoff kamera teras-kompleks kontinu. Cutaway interior, eksterior footprint sama bukan traversable, painter sorting bisa salah oklusi, furnitur geometri prototipe. ENVIRONMENT REVIEW, produksi HOLD, EP01/02 menunggu ACC.

## Batch 06 — Arunika City Environment (2026-12-06)
Detail: ~/workspace/aeydam-universe-ch01/BATCH06-PELAJARAN.md. 17 bangunan LOC-004/005/006, market eksterior-interior footprint sama, mode empty/alive kamera+phase identik (pola kontras EP01 vs EP12), populasi fungsi murni frame (7 pejalan rute + 2 mobil), registry koordinat satu sumber untuk scene/peta/tes, translasi Batch05 [48,0,10] link logis belum kamera kontinu. Terverifikasi test/typecheck/render Remotion 540 frame 1080x1920. Batasan: distrik prototipe, painter sorting aproksimasi, cermin market placeholder belum reveal EP04, interior belum traversable, cahaya palet. CITY REVIEW, produksi HOLD, EP01/02 menunggu ACC.

## Batch 07 — Research Facility (2026-12-06)
Detail: ~/workspace/aeydam-universe-ch01/BATCH07-PELAJARAN.md. Enam zona cutaway LOC-007..011 (eksterior/lab/koridor B1/pusat data/ruang inti/ruang pemulihan), origin lokal per zona + registry anchor/subjek/snapshot 03:17, translasi kota [0,0,-55] link logis belum geometri kontinu, panel ECHO Batch04 di atas footprint Arunika Batch06, state warning→recovery, subtitle cue audio terpisah overlay. Terverifikasi test/typecheck/render Remotion 720 frame 1080x1920. Instalasi terisolasi wajib proxy+CA (NODE_EXTRA_CA_CERTS). Batasan: cutaway tak kontinu, tangga anchor saja, aktor idle depan, pod tanpa animasi, geometri blok sederhana, eSpeak uji timing. FACILITY REVIEW, produksi HOLD, EP01/02 menunggu ACC.

## Batch 07A — Advanced Environment & Geometry v1.1 (2026-12-07)
Detail: ~/workspace/aeydam-universe-ch01/BATCH07A-PELAJARAN.md. Paket Python+GLB bukan Remotion. Lima builder mesh segitiga nyata (city/residential/bedroom/supermarket/lab) primitif tergrup semantik, 17 ID bangunan canon + registry Batch05-07 dipertahankan, detail fisik frame/sill/mullion/awning/curb/marking/rak-produk/pod. Renderer CPU near-plane clipping + depth per-pixel reciprocal (ganti painter sorting), diffuse+fog, sprite karakter alpha+depth anchor, 6 shot kamera posisi+target smoothstep FOV 48°. GLB statis vertex-color: city 140.664 segitiga, supermarket 12.584, residential 3.064, lab 1.136, bedroom 780. EKSEKUSI DITAHAN: baca README ditandai keamanan sistem, instalasi/jalankan kode menunggu izin eksplisit CEO; belum terverifikasi Muse. Batasan: tanpa shadow/AO/emissive (07B), kamera/VFX (07C), HUD/subtitle (07D), karakter billboard statis belum rig, interior stage lokal belum traversable. GEOMETRY REVIEW, produksi HOLD.

## Batch 07B — Advanced Lighting & Atmosphere (2026-12-07)
Detail: ~/workspace/aeydam-universe-ch01/BATCH07B-PELAJARAN.md. Paket 35 file 0 symlink diekstrak ke batch07b/, preview kota pagi/sore/malam, jendela menyala selektif, lampu jalan/kendaraan lokal, cahaya jendela kamar, plafon supermarket, layar cyan lab. Pelajaran: pisahkan geometri 07A dari lighting/atmosfer 07B, sumber cahaya beridentitas+posisi dunia agar pool menempel permukaan bukan overlay, preset interior/eksterior berbeda, kontras empty/alive diperkuat jendela/lampu selektif. EKSEKUSI DITAHAN pemeriksaan keamanan sistem; belum terverifikasi Muse, menunggu izin eksplisit CEO. Kamera/VFX 07C dan HUD/subtitle 07D belum. LIGHTING REVIEW, produksi HOLD.

## Batch 07A+07B — bedah mendalam (2026-12-07)
Detail penuh: ~/workspace/aeydam-universe-ch01/BATCH07AB-PELAJARAN-MENDALAM.md
(baca sebelum menulis builder/lighting produksi sendiri).
- Arsitektur: satu dunia mesh, cahaya lapis terpisah. 07B menyalin 07A,
  hanya mengganti nama grup glass:/emit: + lampu teras. State cahaya
  {day,warm,power,pulse} per shot = bahasa penyutradaraan, dipetakan dari beat.
- Geometri: Mesh.groups semantik (ID canon) → node GLB; box y=dasar;
  bevel=prism chamfer anti-kotak; jendela fisik 5 lapis kedalaman bertingkat
  (frame/kaca/mullion/sill) 60 segitiga — penyebab city 140.664 segitiga,
  produksi wajib LOD jendela + indexed geometry (GLB paket non-indexed 12,3MB).
- Bangunan dari registry data (17 canon), scenery seed terkunci namespace
  terpisah; interior stage cutaway dinding depan terbuka, furnitur berlapis
  + properti kecil = skala manusia.
- Renderer: near-plane clip, raster barycentric reciprocal-depth per pixel
  (akar oklusi painter selesai), abs-facing tanpa culling, sprite satu
  bidang depth (batas: tak bisa tertutup sebagian).
- Lighting: lampu lahir dari geometri emit: (centroid grup→posisi/arah/
  radius/power/cone), pool menempel permukaan. Jendela menyala hash
  deterministik 68% — produksi ganti windowLitRatio per state cerita
  (kota kosong ≈0–0,1; power=0 TIDAK mematikan jendela, jebakan).
- G-buffer 3 pass (albedo/normal/tag) + posisi dunia dari ray; statis per
  shot sehingga frame cahaya murah, kamera bergerak = hitung ulang →
  alasan porting GPU/Three.js. Shadow map matahari orto 1024 7-tap+bias
  sudut, eksterior saja; lampu lokal cone/falloff tanpa shadow (bocor).
- Atmosfer: haze sampel ray lampu, shaft jendela analitik, AO screen-space
  (artefak tepi roll), fog, bloom selektif, roll-off highlight, vignette.
  Karakter: tint day + contact shadow elips lantai; belum terima lampu lokal.
- Kritik: pagi pucat berkabut, foreground jalan kosong, plafon lab meledak
  bloom, Adam datar vs ruangan, jendela 68% salah naratif kota kosong.
- Produksi sendiri: builder TS regenerasi (jangan pakai GLB apa adanya,
  tak ada grup emissive), LOD, state cahaya data, verifikasi runtime
  1080×1920 aktual. HOLD sampai 07C/07D + benchmark akhir CEO.

## Batch 07C — Cinematic Camera & VFX (2026-12-07)
Detail penuh: ~/workspace/aeydam-universe-ch01/BATCH07C-PELAJARAN.md
(baca sebelum menulis kamera/VFX produksi sendiri). Paket CPU Python
288x512, bukan Remotion; diekstrak+bedah baris demi baris, kode paket
belum dieksekusi Muse, angka dari laporan paket.
- Shot = data penyutradaraan satu record: eye/target quadratic Bezier
  ruang dunia, focus 2 titik dunia, state cahaya 07B, aperture, effect,
  handheld. FOV vertikal tetap 48 derajat, bukan zoom gambar.
- Easing quintic smootherstep (vel+akselerasi nol di ujung) pada parameter
  Bezier; rack focus jendela waktu ease((t-0.24)/0.53) tahan awal/akhir,
  jarak fokus proyeksi sumbu forward bukan Euclidean. Handheld micro-drift
  0,009m envelope sin^2 deterministik, hanya lab.
- Urutan efek: lighting -> dust -> motion blur -> DOF -> spotlight ->
  fade. Dust ikut kabur, ring spotlight tetap tajam. G-buffer hitung ulang
  tiap frame saat kamera bergerak = alasan porting GPU.
- Lighting 1 pass face-ID 24-bit ganti 3 pass; visual_depth mencatat
  billboard karakter agar DOF/blur memperlakukannya sebagai permukaan.
- DOF inverse-depth CoC aperture per shot (0,03 kota..1,15 rack), 8 band
  blur ternormalisasi anti-bleed; cap 6px wajib diskalakan resolusi.
  Motion blur reproyeksi subframe shutter 0,65 + penolakan ghost depth,
  kamera saja tanpa gerak objek/disoklusi. Dust 34 mote seed tetap
  berjangkar shaft+depth-test. Spotlight anchor dunia+cek visibilitas,
  overlay editorial bukan lampu. Dip-black 7 frame selektif.
- Tes: deterministik, travel, speed ujung <5% maks, delta efek, rack
  >1m, unit DOF, metadata kamera 300 frame — pola audit wajib ditiru.
- Kritik: jendela 68% salah kota kosong, foreground gelap kosong, Adam
  sprite datar, plafon lab bloom meledak, 288px bukan bukti 1080.
  Produksi: skema shot TS focus berjangkar entitas, DOF/velocity GPU,
  verifikasi 1080x1920. HOLD menunggu 07D + Batch 08.

## Batch 07D — Narrative HUD & Typography v1.2 CENTERED (2026-12-07)
Detail penuh: ~/workspace/aeydam-universe-ch01/BATCH07D-PELAJARAN.md
(baca sebelum menulis HUD/subtitle produksi sendiri). Paket Python
Pillow overlay di atas video 07C 288x512 upscale, preview 540x960,
bukan Remotion (NOT TESTED); diekstrak+bedah baris demi baris, kode
paket belum dieksekusi Muse, angka dari laporan paket. Lato Black
belum terpasang di lingkungan Muse, font tidak disertakan paket.
- Overlay panggung terpisah: layout(meta,cue,t) murni koordinat logis
  1080x1920 skala s=width/1080, teks raster native, CLI PNG transparan
  --no-header/--no-subtitle. Data storyboard.json + subtitle-cues.json
  absolut detik, STYLE token tunggal, metrik layout untuk tes geometri.
- Header rata tengah x=540 di atas gradien krem feathered s/d y=380:
  identitas FIKSI/chapter/episode, judul Lato Black adaptif 79->45
  muat 930 satu baris kata terakhir terracotta, lokasi + kapsul
  HARI/jam titik denyut. Masuk ease-out kubik 420ms, metadata 260ms
  per cut. Judul/grup diukur per kata agar tinta visual yang tengah.
- Subtitle posisi TETAP pusat (540,1500), subtitle_y per-shot diabaikan:
  komposisi shot wajib mengosongkan zona itu. Token slot max(Medium,
  ExtraBold) sebelum wrap = highlight menebal tanpa geser kata/panel,
  pelajaran terpenting 07D. Wrap lebar 670 maks 2 baris font 50->42,
  lebih = error pecah cue. Panel kapsul alpha 90/255 feather+outline,
  bayangan teks menopang kontras. Kata aktif kapsul kuning alpha
  210->235 85ms + pulse 4,5% + halo, cue fade 120ms.
- Alignment ElevenLabs convert-with-timestamps: validasi array/
  monoton/finite, kelompok karakter \S+ jadi kata + offset, tanpa
  alignment gagal tertutup tanpa timing tebakan. Fixture sintetis
  saja. Kata untuk subtitle, bukan fonem/viseme lip-sync. eSpeak WORD
  onset end=onset berikut hanya uji timing.
- Tes: 12 judul x2 resolusi tengah, midpoint kata, deterministik byte,
  panel/pusat tetap, dua baris aman. Belum: kontras, safe platform,
  pembicara ganda, alignment API nyata.
- Kritik: header persisten ~20% frame vs Bible sedikit teks/branding
  1 detik (A/B persisten vs menyusut, keputusan CEO), header 930
  melewati safe right 900 subtitle, speaker cue tak dipakai HUD
  (perlu pembeda Adam/Raka/Nara/ECHO), karaoke dialog bisa ganggu
  akting, semantik HARI/jam = waktu sesi bukan snapshot 03.17,
  panel transparan lemah di adegan terang perlu alpha adaptif luminans.
- Produksi: HUD React/Remotion token STYLE sama, font OFL di-embed,
  token slot precompute, cue audio final + review normalisasi, CPS,
  safe per platform uji HP. 07A-D lengkap, menunggu Batch 08 + CEO.
  Produksi HOLD.

## Master Production SDK v1 / Batch 08 Integration (2026-12-07)
Detail penuh: ~/workspace/aeydam-universe-ch01/MASTER-SDK-PELAJARAN.md
Izin CEO: pelajari dulu, perbaikan kekakuan nanti saat produksi.
Bedah statis saja, tanpa instal/tes/render Muse; angka tes = laporan
paket. Produksi HOLD.
- SDK = Batch 01-07D apa adanya di modules/ (642 file; inventaris
  klaim 654, selisih 12) + lapisan master tipis src/ ~400 baris +
  benchmark montase non-canon 18s 6 shot x3s 540x960 Python/Pillow+
  FFmpeg, BUKAN Remotion (render+typecheck Remotion NOT RUN di paket).
- Master yang dipertahankan: timeline 30fps shot kontigu + frame
  lokal per shot; continuity guard CANON beku + reveal gate per
  episode + voice registry APPROVED wajib ID+approver+beda antar
  role; QC rubrik 100 (20/15/15/10/10/10/10/5/5) fatal override
  ambang 90; production gate 5 blocker; registri canon/ledger/
  lokasi LOC-001-011 (koordinat antar modul masih logis, bukan
  walkable)/voice null pending; skema episode/shot/cue/QC.
- Adapter Remotion hanya memutar 6 klip pra-render 540 upscale ke
  1080 + HUD React port 07D (token slot kata pra-ukur dipertahankan,
  subtitle tetap 540,1500) + audio eSpeak/musik. Bukan rig/dunia
  hidup; 07A-C tetap Python CPU terpisah. Judul React tetap 82px
  (Python adaptif 79->45) risiko luber judul panjang.
- Diagnosis kaku dari kode: aktor front terus, kaki terpaku,
  shift/look konstan, mulut diam, tangan pose statis, satu envelope
  wave, driver kepala/badan monoton 3 detik, ekspresi pop ambang,
  kamera zoom scale 1,025 bukan dolly, cut keras tiap 3,0s, judul
  HUD masuk ulang tiap shot, gaya/resolusi antar shot tak seragam,
  subtitle menimpa tangan/voice-bar, header krem ~23% frame.
- Perbaikan nanti saat produksi: scene hidup native 1080, akting
  pose-to-pose per frasa + eye-lead + listener + ganti sudut +
  blend ekspresi, kamera Bezier 07C + durasi per beat, HUD adaptif
  + pembeda pembicara + keputusan header persisten/menyusut, VO
  ElevenLabs alignment, grading per arc, windowLitRatio per state.
- Keamanan statis: 0 symlink, lockfile registry.npmjs.org saja,
  src bersih exec/env/fetch/eval/kredensial, tanpa API key.

## EP01 v3.4 Direction/Audio/Contact System (2026-12-07)
Project: ~/workspace/aeydam-universe-ch01/ep01-v3-4-direction-audio/project
Reusable untuk episode berikut dan What If:
- Adaptive soundtrack: cue sheet emosi per shot, motif orisinal, layer
  piano/strings/drone/riser/impact + ambience/foley terpisah, sidechain
  ducking dari envelope voice (lookahead), stem menjumlah eksak ke mix,
  ukur RMS per segmen + LUFS + rasio voice/musik. Musik non-dialog
  terdengar jelas (~-22 dBFS RMS), voice ~11 dB di atas musik saat dialog.
  Detail: project/docs/AUDIO-V3-4.md, tools/audio/.
- Physical interaction: pose kontinu satu view untuk transisi bangun
  (recline→duduk tepi→tangan menumpu→toe/heel plant→transfer berat→
  ekstensi lutut→settle), contact anchors dunia, sole clearance vs
  permukaan geometri asli, swap view hanya lewat jembatan threequarter
  tertutup blink. Checker: tools/contact/check-contact.mjs (2250 frame,
  kontinuitas/IK/penetrasi AABB/anchor).
- Direction/QC: rack focus mengikuti titik+timing authored (jangan
  abaikan metadata scene), cliffhanger staging senyap→caption bukti→
  BERSAMBUNG rendah, frame-plan kontak per beat + sample-frames dari MP4
  aktual. Detail: project/docs/DIRECTION-QC-V3-4.md, tools/qc/.
- Batas: billboard 2.5D kontak bidang billboard bukan 3D sejati;
  sintesis piano/strings bukan sampel; voice pending approval.

## Chapter 01 EP02–EP12 buffer — DITOLAK CEO sebagai downgrade (2026-12-08)
KOREKSI: EP01 sudah DIHAPUS dari YouTube/TikTok/Instagram/Facebook pada
2026-12-08 atas perintah Adam ("hapus aja"); link lama tidak live, EP01 ikut
re-upload nanti bila jadwal disetujui. Rantai skor internal
87→89→90→91→92→93→94→95→96→97→98→99 DITOLAK Adam setelah melihat contact
sheet EP12: "nurun banget kualitasnya, downgrade". Skor internal bukan bukti
kualitas; bukti visual (contact sheet/frame aktual di mata CEO) yang
menentukan. Jadwal rilis minggu depan DITAHAN sampai audit visual jujur +
revisi lulus penilaian Adam (stills proof dulu sebelum full render).
Audit: ~/workspace/aeydam-universe-ch01/AUDIT-DOWNGRADE-EP02-EP12.md
Teknik reusable terbukti: salin project episode sebelumnya, satu environment/
sistem baru per episode (kota persimpangan, insert interaktif+TV loop,
supermarket+cermin selektif, montage jam, Research Center+lab+CCTV,
ECHO UI voice bars RMS aktual, koridor+pusat data+hologram peta,
glitch/wireframe terkendali, ruang inti, countdown+runtuh, kota alive
empty/alive), voice registry terkunci premade Free (Adam Will, Raka Liam,
Nara Sarah, ECHO River, Narator Roger), render Remotion chunk resumable
300 frame + concat, contact checker dua aktor, identity gate sebelum render,
adaptive soundtrack motif D-F-A-E + ducking + stems, caption siap pakai di QC.
Batas tetap: billboard 2.5D, word timing bukan forced alignment, insert
canvas di atas raster, audio sintesis belum audisi manusia.
Detail: ~/workspace/aeydam-universe-ch01/production-ep02-ep12/PRODUCTION-PLAN.md
