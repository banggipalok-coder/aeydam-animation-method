---
name: aeydam_character_adam
description: Karakter utama manusia AEYDAM (Adam, rambut hitam belah tengah, jas lab putih, kaus navy, aksen gold) — master SVG berlayer 4 sudut, ekspresi, gestur tangan, lip-sync viseme, rig FK/IK, secondary motion, library gerak natural, integrasi Remotion. Pakai untuk semua animasi karakter AEYDAM; jangan buat ulang karakter mandiri sebelum master/kode referensi disetujui CEO.
---
# Karakter Adam AEYDAM — pelajaran paket ChatGPT (2026-12-06)

Sumber terverifikasi: `~/workspace/aeydam-character/` (packages/ = 8 ZIP + 4 MP4 preview asli;
extracted/ = isi terurai). Catatan belajar lengkap: `~/workspace/aeydam-character/PELAJARAN-KARAKTER.md`.
Produksi penuh HOLD. Kode ChatGPT = bahan belajar/standar pembanding, bukan ditempel apa adanya
untuk produksi; tulis kode sendiri dengan teknik yang sama setelah benchmark disetujui.

## Identitas (jangan diubah/digambar ulang)
- Manusia terinspirasi Adam: rambut hitam belah tengah (bang-R/bang-L terpisah), mata iris
  cokelat gelap + 2 catchlight, alis santai. Pakaian master v2 = JAS LAB PUTIH (kerah, kancing,
  3 saku, emblem A navy-gold kecil, badge "ADAM"), kaus dalam navy, celana hitam, sepatu putih
  aksen gold. BUKAN hoodie — ID legacy `hoodie-torso`/`hood-back`/`drawstrings` dipertahankan
  demi kompatibilitas, isinya torso jas/kerah/kancing. DAM huruf A pensiun sebagai karakter utama.
- Master depan SVG murni vektor (tanpa raster tertanam), viewBox 410x810, 52 ID, 20 pivot.
  PNG transparan 820x1620 hanya inspeksi visual, BUKAN sumber rig. Jangan potong PNG utuh.
- Turnaround 4 sudut = artwork path independen per sudut (depan 52 ID/20 pivot, 3/4 46/20,
  samping 39/18, belakang 31/15), skala sama. Pergantian sudut = cut yang disutradarai;
  JANGAN putar tubuh dengan mempersempit/menskala pose depan. Cermin sudut lawan = draft saja,
  badge/emblem asimetris wajib dikoreksi. Samping & 3/4 menghadap kanan layar: near=R anatomis,
  far=L. Depan/belakang R/L anatomis (R = kanan karakter = kiri layar penonton).

## Rig — cara kerjanya
- Hierarki grup SVG bersarang + `data-pivot` absolut user-space pose netral; rotasi
  `rotate(angle cx cy)` pada grup, anak mewarisi transform induk (FK parent-child):
  character > legs (leg-*-upper > leg-*-lower > foot-*) dan upper-body
  (arm-*-upper > arm-*-lower > hand-*, head > hair-back/ears/face/brows/eyes(iris)/mouth/
  hair-main/bang-R/bang-L/hair-highlights).
- API inti (Professional Rig/Natural Library `src/rig.mjs`):
  `renderRig({view,expression,frame,fps,angles,shift,hands,blink,look,speech,plantFeet,prefix})`
  -> {svg, feet, attachments}. angles = derajat per ID grup dari rig-manifest.json.
  prefix WAJIB unik per instance (semua id + url(#id) di-namespace, anti tabrakan gradient).
  Controller khusus: character/eye/hand/mouth tidak boleh lewat angles (ditolak API).
  Kombinasi tak didukung ditolak eksplisit (ekspresi/tangan khusus/lip-sync = depan saja).
- Timing murni frame: `clamp`, `ease` smoothstep t*t*(3-2t), `cue(f,a,b)`,
  `track(f,keys)` keyframe track interpolasi antar kunci. Pose = fungsi murni frame lokal shot;
  TIDAK ada timer/requestAnimationFrame di jalur render (HTML demo saja). Sinus hanya untuk
  periodik (napas/ayun/lift kaki), bukan penggerak semua aktivitas.
- IK kaki 2 segmen dari panjang tulang artwork sebenarnya (`legIK(hip,knee,ankle,shift,target,branch)`):
  hukum kosinus, branch menentukan arah tekuk, foot angle = -upper-lower (sol rata),
  mengembalikan actual+error+reachable. plantFeet: root shift (weight shift) sementara target
  pergelangan kaki tetap -> kaki tertanam, bukan melayang/menyeret.
- Blink: skala Y mata terhadap pivot mata (translate+scale), iris look dibatasi x[-3,3] y[-2,2]
  (eye lead: tatapan mendahului gestur). 
- Attachment objek: handMarkup dimasukkan ke grup hand-* di dalam forearm asli (jangan duplikasi
  translasi wrist; wrist R=(62,527) L=(365,527), koordinat lokal tangan (0,0)=wrist, +y ke jari).
  attachmentPoint dihitung FK siku->bahu->upper-body->shift. Properti di antara layer back/front
  tangan = efek genggaman. objectRotation mengompensasi jumlah rotasi rantai agar objek tegak
  (body+upper+lower+wrist). Rotasi akhir diperiksa per shot; tidak ada gravity/IK otomatis.

## Ekspresi, tangan, mulut (depan saja)
- 12 ekspresi (neutral/happy/laugh/surprised/confused/thinking/worried/sad/serious/excited/
  embarrassed/speaking): hanya mata/iris/alis/mulut/aksen yang berubah, tubuh+ pivot tetap.
  Jangan ganti seluruh karakter tiap frame untuk animasi akhir; interpolasi transform mata/alis,
  mulut beda topologi di-crossfade/ditukar saat mulut menutup. Urutan akting: netral ->
  anticipation -> reaksi -> settle; jangan acak.
- 12 preset tangan x R/L = 24 SVG (relaxed/open_palm/point/wave/fist/thumbs_up/pinch/
  hold_phone/hold_flask/hold_tube/hold_pill/hold_clipboard); wave = open_palm + animasi wrist
  `wavePose(frame)` deterministik 30fps. Bentuk ditukar diskret, belum rig jari individual.
- Lip-sync: 10 viseme (REST/MBP/FV/A/E/I/O/U/L/C), `poseAt(ms,cues)` + `renderSpeech(...)` murni,
  interpolasi geometri mulut di batas cue pendek, MBP menutup di onset cue. Tanpa sinus/random.
  Cue dari timestamp fonem audio AKTUAL (demo: eSpeak Indonesia "Halo, aku Adam..."), narasi asli
  wajib alignment sendiri. Mulut diterapkan TERAKHIR setelah ekspresi (menimpa mulut ekspresi,
  aksen ekspresi dipertahankan).

## Secondary motion (rambut + jas)
- Harus merespons aksi utama, bukan goyang terus. `lag(frame,driver,{frequency,decay,history})`:
  respons redaman dari riwayat perubahan driver terbatas (1,4 dtk) -> frame-pure, aman scrub/
  render paralel/frame tunggal, tanpa state persisten.
- `applySecondary()` me-warp titik kontrol path SVG (M/L/H/V/Q/C/Z absolut saja) dengan bobot
  smoothstep jarak dari akar: akar rambut & atas jas tetap, ujung bergerak lebih. Saku/garis/
  kancing ikut koordinat sama. Amplitude 0 = markup asli persis. Clamp hair +-12, coat +-25.
  Rambut freq 3,0/decay 9, jas 1,65/4,6 (jas lebih lambat & berat). Ini deformasi kurva
  stylized, bukan simulasi kain/mesh skinning/collision.

## Library gerak natural (8 klip, 870 frame, 30fps)
walk 120f, run 90f, sit 120f, talk 165f, point 90f, think 90f, surprise 90f, object 105f.
- Gait: pisahkan lintasan root dari target sepatu ruang-dunia. Stance: kaki bergerak mundur
  linear relatif root = diam di dunia (foot plant, slip ~0 teruji). Swing: lift sin^2 terpisah
  (walk 34, run 62), pitch sepatu track, IK menyelesaikan sudut. Walk cycle 42f stance 62%
  speed 2,8; run 30f stance 42% (ada fase melayang) speed 4,1. Pelvis turun saat contact,
  naik saat passing. Lengan counterbalance kaki sesisi, siku menekuk arah jalan.
  Root travel & skala kamera disesuaikan bersama; jangan ubah speed terpisah dari stance.
- Sit: anticipation (lean -12..-14) -> pinggul turun/back, kaki tetap (IK target diam) -> settle
  -> bangkit lean lagi. Tanpa collision solver kursi.
- Akting depan: anticipation kecil negatif sebelum aksi (point -0,07, surprise -0,16),
  eye lead, ekspresi berganti per beat, weight shift kecil, tangan ditukar saat a melewati
  ambang, think = grup lengan sama dipindah ke foreground (reorder layer, bukan duplikasi).
- Remotion adapter: Sequence per klip (frame lokal), useCurrentFrame -> renderClip(id,frame),
  komposisi 1080x1920; audio hanya klip talk. Untuk shot produksi pakai fungsi pose `state()`
  + renderSecondaryRig di scene graph sendiri, JANGAN tempel SVG demo utuh (ada judul/latar).

## Verifikasi yang sudah dijalankan (2026-12-06)
Keamanan: 0 symlink, script hanya remotion/tsc/node test, tanpa exec/env/fetch/eval/kredensial.
Natural Library: `npm ci --ignore-scripts` terisolasi 247 paket OK, `npm test` lulus
(870 frame deterministik, ID unik, referensi utuh, maxIK 2,6e-13, maxSlip 4,7e-13,
234 kontak, 12 frame melayang run, 1080 sampel kaki tertanam), typecheck lulus,
render Remotion klip Adam-point 90 frame 1080x1920 30fps 3,000 dtk OK
(out/adam-point-remotion.mp4 + logs/). Preview bawaan 540x960: lipsync 5,5 dtk,
rig 12,5 dtk, secondary 10 dtk, natural 29 dtk (CairoSVG/FFmpeg, bukan Remotion CLI).
Angka tes = konsistensi matematis, BUKAN bukti naturalitas artistik/setara referensi.

## Batasan jujur (jangan diklaim lebih)
Ekspresi/tangan khusus/viseme depan saja; belum blending kontinu 4 sudut, rig jari, mesh
deformation, simulasi kain, serah objek antarkarakter, pendukung berig setara, lingkungan.
Kaki pendek + jas panjang menyamarkan artikulasi. Foot locking menguji pivot pergelangan,
bukan seluruh sol. Suara demo sintetis bukan suara resmi. Belum production-ready;
produksi penuh HOLD sampai benchmark 15-20 dtk + gate CEO lulus.

## Koreksi CEO 2026-12-07 — identity gate wajib (WhatIf EP01)
Adam menilai karakter jas lab putih di AEYDAM WHAT IF EP01 Paket 03 "agak beda, apalagi dari
rambutnya" sampai terasa seperti orang lain. Ia meng-approve episode itu untuk kali ini saja
("anggap saja orang lain... next jangan gitu lagi"), BUKAN sebagai standar identitas baru.
Aturan berikutnya, tanpa pengecualian:
- Sebelum full render, bandingkan still karakter berdampingan dengan master Adam asli
  (siluet & belahan rambut hitam belah tengah bang-R/bang-L, bentuk wajah, mata/alis,
  jas lab + badge/emblem, proporsi). Rambut adalah penanda identitas pertama yang dicek.
- Paket source dari luar yang membawa varian karakter sendiri TIDAK otomatis dianggap
  "karakter Adam original"; verifikasi terhadap master, perbaiki/ganti aset bila meleset,
  dan tunjukkan still identity check ke Adam sebelum render penuh bila ada keraguan.
- Karakter pendukung harus jelas beda pakaian/rambut dari Adam; yang jas lab putih = Adam
  dan harus terbaca sebagai Adam, bukan orang lain berjas lab.
