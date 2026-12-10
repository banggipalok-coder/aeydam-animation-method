---
name: aeydam_animation_engine
description: Mesin produksi animasi AEYDAM GROUP — rig DAM, asset library, engine 2D/2.5D, visual QC, standar master revision, pacing 1-2 detik. Pakai untuk semua video motion graphic AEYDAM.
---
# AEYDAM Animation Engine
Fondasi: ~/workspace/goals/aeydam-group-company-space/files/content-factory/pipeline/
Baca MASTER-REVISION-STANDARD.md + AUDIT-FONDASI.md sebelum produksi.
## Teknologi
Python venv pipeline/.venv (Pillow 13, OpenCV, SciPy, CairoSVG, Faster-Whisper), FFmpeg 8.1.2,
Node 24 + engine-js (Remotion, GSAP, PixiJS, Three.js, resvg, SVGO), Blender 4.0.2, font OFL pipeline/fonts.
Tanpa GPU: cache aset, draft 720x1280, final 1080x1920 saat CPU bebas.
## Cara pakai
- MASTER RIG DAM TUNGGAL: from aeydam_pipeline.dam_rig import DamRig (layer SVG CEO);
  pose wave/run/point/amazed/wink/laugh/megaphone, action idle/walk/run/wave/point/jump/talk/hold/give,
  hold=objek digenggam tangan, draw() kembalikan bbox+jangkar tangan. rig.py prosedural DEPRECATED jangan dipakai.
  JANGAN flatten pose PNG; DAM tidak wajib tiap adegan, objek boleh jadi pemeran utama.
- Aset: assets.objects (uang/koin/HP/dompet/QRIS/laptop/mobil/motor),
  assets.environment (menara rangka/pohon/gedung/warung/jalan perspektif/ruang),
  assets.people_rig person_rig bersendi gestur wave/give/receive/hold_phone/point/walk + jangkar tangan,
  assets.scene_builder warung_scene/counter_scene berlapis perspektif/cahaya/bayangan/parallax,
  assets/external OpenMoji CC BY-SA (atribusi), lisensi di LICENSES.md.
- Engine: aeydam_pipeline.engine (easing/spring/seg/Camera/color_wipe/zoom_transition/
  kinetic_title/render_video) + effects/labels/lighting/scene/transitions/typography.
- QC wajib sebelum selesai: aeydam_pipeline.qc.run_qc elemen fokus (bbox alpha aktual),
  cek terpotong/tabrakan/kebelah/hilang/frame hitam-diam. Error QC = perbaiki, jangan upload.
## Standar visual (master revision)
Perubahan visual tiap 1-2 detik, elemen muncul berurutan, satu fokus per beat, lingkungan
foreground/middle/background + perspektif + bayangan kontak, gradasi/vignette/bokeh/cahaya,
detail benda dikenali (uang mirip rupiah), label pill berikon, judul miring putih-gold kinetik,
caption ringan, kamera pan/zoom/tracking, transisi berkarakter, ending DAM dominan.
VO ElevenLabs.io Roger konsisten, bahasa ikut tren. Skill konsep: motion-graphics-by-nalarka.
Referensi = standar teknik, jangan salin karakter/logo/identitas.
## Pelajaran 3D story shorts (pipeline/PELAJARAN-3D-STORY-SHORTS.md)
Cerita+suara+video dirancang bersama, bukan ditempel akhir. Disiplin wajib:
style bible terukur dari referensi (cuts/kamera/warna/ink/DOF dalam angka);
naskah formula hook-eskalasi-twist-CTA + fakta bersumber; VO dulu lalu
words.json per kata (faster-whisper), reaksi visual 0-3 frame sebelum kata;
template world/kamera dipakai ulang (scene_builder + tabel shot/kamera);
stills/contact sheet/side-by-side sebelum final; kunci timing gambar sebelum
suara, musik ducking, SFX event table; caption kata aktif kinetik;
render per-frame resumable + mux audio terpisah. Jalur naik kelas: DAM 2D
billboard berig dalam world 3D Three.js/Remotion (skill cartoon-3d-short).
## Bukti & uji
tests/benchmark2-15s.mp4 1080x1920 30fps + benchmark2-contact.jpg (contact sheet DULU sebelum final),
  dam-master-contact.jpg, assets-people-v2-contact.jpg, warung-preview.jpg, remotion-proof.png.
  Render final wajib 1080x1920 min 30fps per-frame resumable; 720p hanya preview.
  Remotion engine-js/src/index.jsx (markup/spring/Sequence) dipertahankan fondasi komposisi.
  Audit: pipeline/AUDIT-INSTALASI.md. Jalankan ulang tests/benchmark2.py setelah ubah rig/aset.
## Foundation v3 (2026-12-06)
DAM multi-sudut assets.dam_views.dam_view(view=front|side|back|threequarter,
action idle|walk|wave|give|receive|hold,talk,look) — konstruksi per sudut,
bukan flip. Tangan berjari selalu menyambung manset (dam_rig overlay +
people_v3 look/talk). Interior assets.scene_builder.warung_interior_v3 +
counter_front (foreground setelah karakter) + warm_light. Objek v3:
es_teh, phone_v3(app|scan|nominal|sukses), hand_closeup. Pustaka permanen
assets.library_v3 (bus/sekolah/RS/kantor/pasar/alam/menara/grafik/peta/diagram,
orisinal kode; eksternal berlisensi di assets/external).
Shot wajib bervariasi nyata: wide side-walk, medium dialog saling pandang,
close-up tangan, POV over-shoulder, close-up layar, objek saja, CTA.
Bukti: tests/benchmark3-15s.mp4 + benchmark3-contact.jpg,
dam-views-v3-contact.jpg, people-v3-contact.jpg, warung-interior-v3.jpg,
library-v3-contact.jpg. Skor jujur: pipeline/SKOR-V3.md.
## Koreksi v3.1 — identitas master terkunci
DAM WAJIB dari master SVG CEO: assets.dam_master.dam_master(view,action)
(depan=DamRig persis; samping/belakang/3-4 transformasi layer master,
pivot bahu/pinggul, tangan hitam berjari). dam_views prosedural DEPRECATED
(identitas berubah). Close-up tangan DAM: dam_hand_closeup (hitam+manset).
Master terkunci pipeline/versions/master-v2/MANIFEST.json; jalankan
tests/visual_regression.py sebelum gabung adegan. Cerita transaksi:
harga vs bayar vs kembalian eksplisit; tunai & QRIS = alternatif berlabel,
jangan bayar dua kali; aplikasi pembayaran fiktif diberi label ilustrasi.
## Foundation v4 — ilustrasi AI berlayer (2026-12-06, HOLD produksi penuh)
assets/v4/*.png plate AI orisinal (interior/eksterior warung, cast chroma,
props) + assets.v4_lib: plate(par,zoom,blur) parallax, cast(name) komponen
chroma-key, grade_dam (gradient+rim, identitas master utuh),
contact_shadow, atmosphere (vignette/warm/dust), alive (napas/ayun).
Benchmark tests/benchmark4.py 18 detik + contact sheet DULU, skor jujur
pipeline/SKOR-V4.md. Gap utama: DAM flat vs cast AI 3D beda gaya, cast
belum berig pose, objek transaksi masih flat. Produksi penuh HOLD sampai
CEO menyetujui benchmark berdasarkan kualitas visual, bukan skor internal.
KOREKSI v4.1: DILARANG campur gaya (DAM vektor + manusia semi-realistis +
lingkungan realistis = DAM stiker). Unified stylized 2D/2.5D wajib:
assets/v4/*stylized* + assets.v4_stylized (true layered, pendukung layer
kepala/badan/lengan/kaki/kedip, pedagang sama sepanjang transaksi).
Art direction test 3 komposisi dulu sebelum benchmark baru.
## Karakter utama Adam (2026-12-06, menggantikan DAM huruf A)
Baca skill aeydam-character-adam + ~/workspace/aeydam-character/PELAJARAN-KARAKTER.md.
Master jas lab putih/kaus navy/rambut hitam belah tengah, SVG berlayer 4 sudut,
rig FK/IK, ekspresi/tangan/viseme depan, secondary motion, library 8 gerak.
Paket asli ~/workspace/aeydam-character/packages/, terurai extracted/.
Jangan buat ulang karakter mandiri; produksi HOLD sampai benchmark+gate CEO.
## Cinematic Benchmark v1.0 (2026-12-06)
Baca skill aeydam-cinematic-benchmark + ~/workspace/aeydam-cinematic-benchmark/PELAJARAN-CINEMATIC-BENCHMARK.md.
Standar baru: satu dunia XYZ, kamera posisi/target FOV tetap, cutaway interior-eksterior,
anchor objek untuk label/spotlight/airflow, karakter Adam billboard berig, typography
outline, audio cue frame. Render Remotion benchmark terverifikasi 1080x1920/540 frame;
produksi penuh tetap HOLD menunggu persetujuan kualitas CEO. Kode contoh bahan belajar,
tulis kode sendiri untuk produksi.
