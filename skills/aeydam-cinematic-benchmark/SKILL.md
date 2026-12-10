---
name: aeydam_cinematic_benchmark
description: Standar motion graphics sinematik AEYDAM dari Cinematic Benchmark v1.0 — dunia XYZ, kamera posisi/target berlensa tetap, cutaway interior-eksterior, anchor objek, rig Adam billboard, spotlight/airflow, kinetic typography outline, audio cue frame, dan verifikasi Remotion. Pakai saat merancang atau menilai video edukasi AEYDAM; tulis kode sendiri, jangan tempel template benchmark.
---
# AEYDAM Cinematic Benchmark — standar pengembangan

Sumber belajar terverifikasi 2026-12-06:
`~/workspace/aeydam-cinematic-benchmark/PELAJARAN-CINEMATIC-BENCHMARK.md` dan
`VERIFIKASI-CINEMATIC-BENCHMARK.md`. Project contoh:
`~/workspace/aeydam-cinematic-benchmark/project/`. Produksi penuh HOLD sampai CEO
menyetujui kualitas benchmark. Contoh ChatGPT adalah bahan belajar/standar pembanding;
untuk produksi, tulis kode dan aset sendiri untuk topik baru.

Baca juga skill `aeydam-character-adam`, `motion-graphics-by-nalarka`, dan
`animation_render_truth_gate` sebelum produksi.

## Arsitektur yang terbukti

- Inti animasi frame-pure: satu fungsi frame lokal menghasilkan adegan deterministik.
  Remotion menjadi kompositor/timeline/renderer dan memainkan audio; jangan mengklaim
  Sequence/interpolate/spring dipakai bila kode sebenarnya memakai cue/track sendiri.
- Pisahkan timing, kamera, dunia, detail, karakter, VFX, typography, transisi, audio cue,
  dan adaptor Remotion. Setiap modul punya satu tanggung jawab dan dapat diuji.
- SVG vektor boleh dirancang pada koordinat 540x960 lalu dirender 1080x1920, asalkan
  keterbacaan ponsel diperiksa. String SVG besar dan aset tertanam adalah biaya nyata;
  ukur waktu render dan jangan menyembunyikannya.
- Determinisme wajib: tanpa timer dinding, random tanpa seed, atau state persisten.
  Frame yang sama harus menghasilkan output yang sama untuk scrub/render paralel.

## Dunia XYZ dan kamera

- Satu dunia, satuan konsisten: X lateral, Y atas, Z menuju kamera. Semua objek penting
  punya anchor XYZ sebagai sumber kebenaran tunggal.
- Kamera = posisi + target look-at + FOV tetap. Basis forward/right/up dari cross/dot
  product; proyeksi focal/z; near-plane clipping sebelum pembagian.
- Animasikan posisi dan target kamera untuk dolly/crane/pan/orbit. Crop/zoom gambar bukan
  kamera dan bukan parallax. Lensa tetap kecuali perubahan lensa adalah keputusan shot
  yang dinyatakan.
- Antrean kedalaman: layer kasar lalu depth kamera; bias hanya untuk detail yang memang
  menempel pada permukaan. Box enam wajah, culling normal, shading normal-matahari, fog
  jarak, bayangan arah, dan bayangan kontak.
- Sprite/billboard dijangkar pada titik dunia dan diskala focal/z, masuk antrean depth
  yang sama. Akui batasnya: bukan mesh 3D, bukan oklusi per piksel, tidak ada collision.
- Interior-eksterior memakai dunia yang sama. Fasad cutaway boleh memudar sebagai cheat
  penyutradaraan yang disengaja, tetapi kontinuitas rumah/objek/karakter harus terjaga
  dan handover kamera antarshot tidak boleh melompat.

## Karakter dan akting

- Karakter utama Adam jas lab putih dari skill `aeydam-character-adam`; jangan gambar
  ulang, jangan potong PNG utuh, jangan pakai DAM huruf A.
- Dalam dunia XYZ, karakter billboard dijangkar di tanah dengan tinggi dunia dan bayangan
  kontak. Bila sudut kamera berubah besar, pilih artwork sudut yang benar atau batasi
  shot; jangan memalsukan putaran dengan skala pipih.
- Akting dari track frame lokal: anticipation kecil, eye lead, ekspresi per beat, weight
  shift, gestur bertujuan, settle. Kaki menapak dengan IK; tangan/attachment mengikuti
  FK; secondary rambut/jas dari lag teredam riwayat driver.
- Karakter tidak wajib bergerak terus. Kaki menapak, pandangan, gestur, objek, lingkungan,
  dan kamera yang bertujuan lebih penting daripada gerakan tubuh kompleks.
- Sinus hanya periodik: napas, ayunan, lift kaki, denyut efek. Bukan penggerak semua aksi.

## Objek, VFX, dan hierarki fokus

- Label, spotlight, garis penghubung, dan aliran mengikuti anchor XYZ objek yang sama
  setiap frame. Label layar boleh di-clamp, titik anchor tidak boleh berbohong.
- Circular spotlight: mask dengan lubang pada anchor terproyeksi, radius dari focal/z
  dengan clamp, kemunculan berurutan bila menghitung/menjelaskan objek. Periksa lingkaran
  tidak terpotong tepi frame tanpa alasan.
- Airflow/konveksi adalah kurva dunia terproyeksi dengan dash bergerak dan panah tangen.
  Nyatakan sebagai ilustrasi sebab-akibat bersyarat, bukan simulasi fisika.
- Sinar, patch permukaan, impact, speed cue, dan shutter trail harus punya cue masuk/
  keluar dan alpha nol benar-benar mati. Speed cue/shutter bukan optical motion blur.
- Satu fokus per beat. Efek menjelaskan cerita; dekorasi yang menutupi kelemahan adegan
  dilarang.

## Typography dan transisi

- Tabel shot: pill, judul dua baris, kata kunci warna, caption, frame mulai/selesai.
  Pill pop, baris judul berurutan, caption setelah judul dan mengikuti narasi.
- Outline vektor teks memberi hasil identik tanpa font binary, tetapi inventaris copy
  tetap dan string baru memerlukan outline baru. Gagal keras bila outline hilang lebih
  baik daripada fallback diam-diam.
- Transisi utama dari perpindahan kamera dan perubahan dunia. Hindari kartu warna kosong
  bila kontinuitas ruang dapat membawa penonton.
- Periksa judul tidak menimpa garis atap/objek penting dan caption tidak menutupi kejadian.

## Audio

- Cue table dalam frame: judul, kamera, objek, airflow, resolusi, akhir. SFX mengikuti
  event visual, bukan ditempel acak.
- Stem terpisah music/ambience/sfx/voiceover/mix; jangan menjumlahkan stem dan mix.
  Ambience berubah mengikuti interior/eksterior.
- Ducking dari durasi VO aktual. Ukur peak, mean/max volume, jumlah sampel, dan clipping.
- Suara sintetis sementara bukan VO resmi. Produksi memakai VO yang disetujui CEO,
  mengukur ulang timing/caption, dan alignment viseme dari audio aktual bila mulut bicara.

## Verifikasi dan gerbang

- Paket contoh: periksa package/lockfile/lifecycle, isolasi tanpa kredensial,
  `npm ci --ignore-scripts`, tes, typecheck, render Remotion aktual apa adanya, log,
  ffprobe, contact sheet, dan perbandingan preview.
- Tes wajib: determinisme, NaN, ID/referensi SVG, target/lensa kamera, near clipping,
  anchor viewport, handover shot, efek alpha nol, cue typography, audio timeline/sampel.
- Tes dan SSIM hanya membuktikan konsistensi matematis/reproduksi. Visual dan Animation
  Gate dinilai dari contact sheet, tampilan ponsel, referensi, dan persetujuan CEO.
- Benchmark terverifikasi 2026-12-06: render Remotion 1080x1920, 30 fps, 540 frame,
  AAC stereo 48 kHz; SSIM seluruh frame vs preview diskala 0,988688. Kekurangan jujur:
  karakter kecil di shot lebar, spotlight terpotong tepi, judul finale menimpa garis atap,
  lingkungan geometris sederhana, billboard depan, tanpa lip-sync/VO resmi.
- Jangan membuka produksi penuh, target volume, atau benchmark mandiri berikutnya sebelum
  CEO menyetujui kualitas dan arah pengembangan.
