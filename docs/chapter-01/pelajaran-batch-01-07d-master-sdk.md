# Pelajaran Batch 01–07D + Master SDK

Catatan belajar dari paket benchmark dan pengembangan bertahap sebelum produksi Chapter 01. Urut kronologis.

---

## BATCH01-PELAJARAN.md

# Batch 01 Character Visual v1 — pelajaran
Status VISUAL_REVIEW, belum production-approved, produksi HOLD.
6 karakter: Raka CHR-002, Nara CHR-003, Dimas/Maya/Fikri/Lina non-canon crowd placeholder.
24 SVG turnaround berlayer (4 sudut x6), 72 ekspresi depan (12x6), 6 PNG depan transparan, 13 JPG sheet, Preview.html offline, character-registry.json, src/build.py+validate.py. Canvas bersama 410x810, proporsi/wajah dasar Adam, Adam asli tidak diubah, tanpa logo di karakter baru.
Raka: rambut cokelat side-swept asimetris, hoodie olive, dalaman krem, celana charcoal, sepatu abu, jam tangan kiri. Bible: hoodie teal/hijau gelap — olive dekat tapi perlu approval CEO.
Nara: ponytail, jas riset putih, dalaman burgundy, celana beige. Bible aksen biru abu-abu — burgundy menyimpang, perlu approval.
Validasi: PASS 6 karakter 96 SVG, XML/ID unik/ref lokal/canvas/no logo. Tanpa symlink/script berbahaya/kredensial. Tidak ada package.json/Remotion/render animasi di batch ini.
Kekurangan: ekspresi depan saja, belum rig penuh/eye-hand-mouth/secondary (Batch02), crowd belum diversitas usia/badan, sudut varian gambar terpisah bukan rotasi 3D, jangan asumsikan rig Adam lama cocok tanpa adaptasi, namespace ID per instance bila inline.


---

## BATCH02-PELAJARAN.md

# Batch 02 — Character Rig & Animation v1.0 (pelajaran, 2026-12-06)

Status paket: **ANIMATION REVIEW**, belum production-approved. Produksi HOLD.
Project: `aeydam-universe-ch01/batch02/` (136 file dari ZIP CEO).
Render aktual: `out/batch02.mp4`, log di `logs/`.

## Isi
- 7 karakter didukung rig bersama: Adam (referensi lama, tidak diubah) + Raka,
  Nara, Dimas, Maya, Fikri, Lina (Batch 01). 4 sudut independen per karakter,
  12 ekspresi depan, 12 gestur tangan, 10 viseme, 8 klip gerak per karakter.
- 8 klip preview 870 frame/29 dtk: walk Dimas, run Fikri, sit Maya,
  talk Raka, point Nara, think Lina, surprise Raka, object (hold phone) Nara.
- Remotion adapter: komposisi `Batch02CharacterRig` + 8 komposisi klip,
  1080×1920 30fps, Sequence frame lokal per klip, audio demo hanya di talk.

## Verifikasi (dijalankan Muse, terisolasi tanpa kredensial)
- Keamanan: tanpa symlink/traversal; scripts hanya studio/render/typecheck/test;
  lockfile 295 paket, 294 dari registry.npmjs.org; satu-satunya install script
  esbuild dilewati via `npm ci --ignore-scripts` (247 paket, exit 0).
  Source tanpa child_process/process.env/fetch/eval/kredensial.
- `npm test` PASS: 6.090 pose frame (7×870) deterministik dua kali render,
  28 view, 84 tes gestur, ID multi-instance unik, IK error maks 2,6e-13,
  stance drift maks 4,7e-13.
- `npm run typecheck` PASS.
- Render Remotion aktual 870/870 frame exit 0, 1m49d (Chrome Headless Shell
  memakai cache versi sama dari project benchmark terverifikasi karena unduhan
  lewat proxy gagal SSL; kode tidak diubah). Output H.264 1080×1920 30fps
  870 frame, AAC, 29,013 dtk, 4,3 MB.
- SSIM vs preview ChatGPT 540×960 diskala: All 0,9951 — bukti reproduksi
  konsisten, bukan kualitas artistik/setara referensi.

## Cara menulis kodenya (inti pelajaran)
- Rig = hierarki grup SVG asli artwork + pivot manifest per sudut.
  `renderRig()` menyisipkan transform rotate di pivot sendi; grup bersarang
  mewarisi transform (FK parent-child). API menolak kombinasi belum didukung
  (ekspresi/tangan/viseme hanya tampak depan) secara eksplisit.
- Pose = fungsi murni frame lokal. `track(f, keys)` interpolasi smoothstep
  antarkeyframe; anticipation nilai negatif kecil sebelum aksi; eye lead
  (tatapan cue lebih dulu dari gestur); settle/hold; blink segitiga 3 frame.
  Sinus hanya periodik (pelvis gait, lift swing), bukan penggerak akting.
- Gait jalan/lari tampak samping: kaki stance adalah target diam di ruang
  dunia sementara root berjalan (relatif root bergerak mundur linear);
  swing lift + pitch terpisah dengan koreksi root travel; IK 2 segmen dari
  panjang tulang artwork; pelvis turun saat contact, naik saat passing/flight;
  lengan counterbalance kaki sesisi, siku menekuk searah jalan; lari ada fase
  melayang (stance 0,42 vs jalan 0,62), lean badan lebih besar.
- Duduk: anticipation lean, pinggul turun-mundur, kaki tetap tertanam via IK
  ke target diam, kepala mengompensasi lean; kursi sederhana terstaging.
- Berbicara: viseme dari cue fonem audio (eSpeak hanya uji timing; produksi
  ElevenLabs final + alignment), penutupan M/B/P dijaga, crossfade hanya di
  tepi cue pendek; gestur wave lalu present bergantian, bukan sinus.
- Menjelaskan (point): tatapan mendahului, tangan point, kepala/badan ikut.
  Berpikir: ekspresi berubah bertahap, pandangan menyamping-atas, tangan
  pinch di dagu (foreground reorder), jeda. Terkejut: anticipation negatif,
  ledakan pose, overshoot turun, pemulihan, ekspresi berganti per fase.
- Memegang objek: attachment point mengikuti rantai FK tangan
  (lower→upper→upper-body), rotasi objek dikompensasi agar tegak,
  foreground arm reorder eksplisit; palet kulit per karakter pada tangan
  pengganti, jam tangan Raka dipertahankan.
- Secondary motion frame-pure: lag redaman dari riwayat driver terbatas
  (rambut cepat, jas/pakaian lambat), warp kurva berbobot jarak dari akar;
  amplitudo dikurangi untuk pakaian kasual pendek. Tanpa state persisten.
- Namespace prefix per aktor untuk ID SVG unik saat banyak karakter;
  root travel gait dikembalikan terpisah untuk diterapkan scene pada skala
  penempatan aktor; `feet` untuk target numerik.

## Kekurangan jujur
- Ekspresi/gestur/viseme hanya tampak depan; 4 sudut artwork independen,
  bukan putaran kontinu/3D; belum over-the-shoulder.
- Tes membuktikan konsistensi matematis (determinisme, IK, drift), bukan
  naturalitas artistik, kontak sol, tabrakan, atau anatomi.
- Duduk tanpa collision solver; kontak tangan-objek authored attachment,
  bukan grasp solver; oklusi foreground eksplisit, bukan occlusion engine.
- Belum percakapan multikarakter, serah objek antarkarakter, pencahayaan
  scene penuh, akting produksi — itu Batch 03.
- Audio talk eSpeak uji timing, bukan ElevenLabs/voice lock; jangan pakai
  untuk publikasi. Crowd proporsi masih seragam.
- Approval berdasarkan menonton preview aktual CEO, bukan tes lulus.


---

## BATCH03-PELAJARAN.md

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


---

## BATCH04-PELAJARAN.md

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


---

## BATCH05-PELAJARAN.md

# Batch 05 — Residential Environment v1 (2026-12-06)

Status: ENVIRONMENT REVIEW, belum production-approved. Produksi HOLD, EP01/02 menunggu ACC CEO, tidak diupload.

## Isi
- Lima builder lingkungan `src/residential.mjs`: bedroom (LOC-001), living/kitchen/exterior (LOC-002), neighborhood (LOC-003), plus furnitur, pohon, mobil, geometri pintu.
- `src/renderer.mjs`: proyeksi perspektif CPU ke SVG, lensa vertikal tetap 48°, near-plane clipping, shading direksional per-face, 4 preset cahaya (morning/day/evening/night), depth-sorted polygons, sprite menghadap kamera.
- `src/scene.mjs`: benchmark 600 frame/20 detik, 5 shot (bedroom 0-119, living 120-239, kitchen 240-329 prop shot kosong, exterior 330-434, neighborhood 435-599). Interior cut, handoff teras-ke-kompleks posisi+target kamera sama persis.
- `environment-registry.json` + `assets/House_Floorplan.svg`: satu denah bersama, satuan meter stylized, +Z ke jalan, pintu depan/teras x=2.65, snapshot jam 03:17, episode canon 1/2/3/12.
- Audio ambience/musik sintetis orisinal, tanpa dialog. Preview.html scrubber offline.

## Pelajaran inti
- Satu denah/koordinat dunia untuk semua ruangan: anchor kamar [-2.65,0,1.5], ruang tamu [2.65,0,1.5], dapur [2.65,0,-2.525], entry [2.65,0,4.15], teras [2.65,0,5.05], jalan z=10. Pintu interior dan eksterior di posisi dunia yang sama.
- Cutaway interior hanya dinding belakang + satu sisi; eksterior builder terpisah di footprint sama, bukan rumah traversable.
- Kamera posisi+target diinterpolasi ease per shot, FOV tetap; perubahan skala dari gerak kamera nyata.
- Karakter billboard sprite di titik tanah dunia dengan contact shadow ellipse; skala/cahaya aproksimasi.
- Preset cahaya mengubah warna/shading, bukan simulasi siang-malam fisik.

## Kekurangan jujur
- Bukan mesh 3D/WebGL/PBR; painter sorting bisa salah oklusi poligon besar/tumpang tindih.
- Jendela eksterior vs interior belum audit kontinuitas final; belum jalan menembus pintu, bayangan/refleksi realistis, skyline kota, fisika, interaksi karakter-properti.
- Furnitur/rumah sekitar geometri sederhana prototipe, menunggu persetujuan visual CEO. Jam dinding stylized, cek keterbacaan 03:17 di skala episode.
- Batch 06 memperluas koordinat jalan/kontinuitas kota; Batch 08 integrasi final.

## Verifikasi
Ekstraksi selesai, 0 symlink. Instalasi/uji/typecheck/render Remotion BELUM dijalankan: hasil exec ekstraksi ditandai pemeriksaan keamanan sistem, sehingga menjalankan kode paket ditahan sampai CEO memberi izin eksplisit setelah pemberitahuan itu. Preview dan contact sheet bawaan paket diperiksa visual.


---

## BATCH06-PELAJARAN.md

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


---

## BATCH07-PELAJARAN.md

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


---

## BATCH07A-PELAJARAN.md

# Batch 07A — Advanced Environment & Geometry v1.1 (2026-12-07)

Status: GEOMETRY REVIEW, belum production-approved. Produksi HOLD. Batch 08 tetap ditunda; 07B lighting, 07C camera/VFX, 07D HUD/typography menyusul.

## Pemeriksaan statis (eksekusi ditahan)
- ZIP 28 file, 0 symlink, diekstrak ke batch07a/. Paket ini Python + GLB, BUKAN Remotion: tidak ada package.json/src Remotion, jadi tidak ada typecheck/render Remotion yang bisa diklaim dari paket ini.
- Hasil baca README ditandai pemeriksaan keamanan sistem, sehingga instalasi dependensi dan menjalankan kode paket DITAHAN sampai CEO memberi izin eksplisit setelah pemberitahuan itu. Belum ada instalasi, uji, atau render ulang oleh Muse; angka di bawah dari file laporan paket + pemeriksaan statis Muse, bukan verifikasi eksekusi.
- Pemindaian source: tidak ada fetch/eval/kredensial/jaringan. Temuan: tools/build.py memakai subprocess hanya untuk encoder/probe video lokal; src/render.py membuka PNG karakter lokal. GLB terdeteksi glTF binary v2 dengan ukuran cocok mesh-report.json.

## Isi
- Lima builder mesh segitiga nyata: city, residential, bedroom, supermarket, lab (src/world.py) di atas primitif bernama src/geometry.py (box, prism chamfer/bevel, gable roof, cylinder, sphere; Y-up, meter, grup semantik per objek/bangunan).
- Registry Batch05–07 dipertahankan: 17 ID/footprint bangunan canon Arunika, dimensi rumah, pintu x=2.65, jalan z=10, snapshot 03:17. Bangunan latar tambahan = scenery, tidak menimpa ID canon. Interior adalah stage lokal terpisah; tidak diklaim traversal kontinu atau penggabungan geografis.
- Detail fisik, bukan tekstur datar: frame jendela + kaca + sill + mullion, awning + tiang, cornice/plinth/roof unit, trotoar/curb/crosswalk/marking, pohon/lampu jalan/mobil parkir, rak + produk berwarna, cooler, checkout, bench lab + monitor + pod ECHO, furnitur kamar.
- Renderer CPU src/render.py: clipping near-plane per segitiga, depth test per-pixel reciprocal-depth (menggantikan painter average-depth Batch05–07), diffuse sederhana + fog jarak, sprite karakter alpha-tested camera-facing dengan uji depth anchor. Bukan GPU/Three.js/Remotion.
- Scene src/scene.py: 6 shot × 2 detik = 360 frame 12 detik, kamera posisi+target easing smoothstep deterministik, FOV vertikal tetap 48°, billboard Adam (bedroom) dan Adam+Raka (lab) statis.
- GLB statis tergrup vertex-color + normal, material double-sided rough nonmetallic: city 140.664 segitiga/43 node/12,3MB, supermarket 12.584/15, residential 3.064/10, lab 1.136/15, bedroom 780/25. Laporan paket menyatakan reimport count cocok; belum diverifikasi visual di Blender/Three.js dan belum diverifikasi ulang Muse.
- Preview paket: MP4 432×768 30fps 12 detik silent + 6 still + contact sheet. Visual: kota jauh lebih terstruktur (fasad berjendela fisik, jalan/persimpangan terbaca), interior rak/lab berdimensi; rumah eksterior masih sederhana, karakter sprite statis kecil di lab.

## Pelajaran teknik
- Naik kelas dari SVG painter ke mesh segitiga + depth buffer per-pixel menyelesaikan akar salah oklusi Batch05–07; urutan gambar tidak lagi bergantung rata-rata kedalaman poligon.
- Geometri prosedural bernama/tergrup semantik = aset bisa diekspor GLB per grup dan diedit/diadaptasi (Three.js/Blender) tanpa kehilangan identitas bangunan canon; registry tetap satu sumber koordinat.
- Detail terbaca datang dari geometri kecil berulang yang murah (frame/sill/mullion/awning/curb/marking/produk) dengan variasi warna deterministik, bukan tekstur besar.
- Sprite karakter harus ikut depth test anchor agar tertutup/terlihat benar terhadap mesh; billboard statis belum rig Batch02.
- Kamera shot sebagai data posisi+target + easing smoothstep + FOV tetap konsisten dengan standar batch sebelumnya, kini di atas dunia mesh nyata.

## Kekurangan jujur
- Belum dieksekusi/diverifikasi Muse (instalasi/uji/render ditahan izin CEO pasca pemberitahuan keamanan); klaim deterministik/reimport masih dari laporan paket.
- Belum ada cast shadow/AO/emissive jendela/lampu jalan-kendaraan/bloom/volumetrik/grading (07B), kamera sinematik/VFX (07C), HUD/subtitle dinamis (07D).
- Karakter billboard statis, belum rig/akting Batch02–03; lalu lintas parkir, tanpa collision, pintu/cermin/terminal belum interaktif/reflektif; sebagian primitif open-bottom, anti-aliasing belum production-grade.
- Ruangan rumah/fasilitas lain Batch05/07 belum di-upgrade; interior stage lokal belum traversable.


---

## BATCH07AB-PELAJARAN-MENDALAM.md

# Batch 07A + 07B — Bedah Mendalam (2026-12-07)

Status: GEOMETRY/LIGHTING REVIEW, belum production-approved. Produksi HOLD.
Metode: baca statis seluruh source (`geometry.py`, `world.py`, `scene.py`,
`render.py`, `lighting.py`, `tools/build.py`, registry, laporan JSON) +
preview visual. Eksekusi paket ditahan pemeriksaan keamanan; angka paket
belum diverifikasi ulang Muse. Dokumen ini pelajaran teknik, bukan klaim render.

## 1. Arsitektur dua lapis (inti pelajaran)

07A = **geometri saja**: mesh segitiga bernama/tergrup + renderer depth.
07B = **cahaya di atas geometri yang sama**: source 07B menyalin 07A utuh
(geometry/render/scene identik; world.py hanya beda penamaan grup emissive
+ 3 lampu teras). Jadi peningkatan visual dilakukan dengan mengganti
*model pencahayaan*, bukan menggambar ulang dunia. Ini pola yang wajib
dipakai produksi sendiri: satu dunia, banyak state cahaya (pagi kosong
EP01 vs malam vs kota hidup EP12) tanpa aset baru.

Konvensi dunia: Y-up, satuan meter, warna vertex (tanpa tekstur/UV),
FOV vertikal tetap 48°, kamera posisi+target.

## 2. 07A geometri — cara membangunnya

### Primitif (`geometry.py`, 45 baris)
- `Mesh.groups`: dict nama grup → daftar segitiga (a,b,c,warna). Nama grup
  adalah identitas semantik (ID bangunan canon, `shelf_2`, `echo_pod_left`),
  dan grup inilah yang jadi node GLB. Pelajaran: **identitas dulu, bentuk
  kemudian** — grup memungkinkan ekspor/edit/registry tanpa kehilangan canon.
- `box(x,y,z,w,h,d)`: y = dasar (bukan pusat), x/z = pusat. Konvensi ini
  membuat semua builder berpikir "taruh di lantai y=0, tinggi h" — jauh lebih
  mudah daripada pusat. 6 quad = 12 segitiga, termasuk sisi bawah (boros
  tapi aman untuk kamera rendah/cutaway).
- `prism(pts,y,h)`: ekstrusi poligon XZ; `bevel` = prism 8 titik chamfer
  (sudut terpotong r ≤ 24% sisi) — trik murah membuat mobil/pod/rak tidak
  terlihat kotak tajam; `gable` atap pelana; `cylinder` prism n-gon;
  `sphere` lat-long 10×6 untuk tajuk pohon (3 bola beda hijau/offset =
  siluet organik murah).
- Tidak ada UV, tekstur, atau material selain warna per segitiga. Seluruh
  "detail" adalah geometri + variasi warna deterministik.

### Jendela fisik (`window()`)
Satu fungsi, 4 orientasi fasad (front/back/left/right) lewat transform
lokal (u,v,depth). Lima lapis box dengan kedalaman bertingkat:
frame (0.025) → kaca mundur (0.073) → mullion vertikal+horizontal (0.102)
→ sill menonjol di bawah (0.12, lebih lebar). Kedalaman berbeda inilah yang
membuat jendela terbaca 3D saat kamera bergerak (paralaks nyata), bukan
gambar tempel. Biaya: 5 box = 60 segitiga per jendela — penyebab utama
city 140.664 segitiga. Produksi sendiri: jendela jauh cukup frame+kaca
(24 segitiga) atau instancing; mullion/sill hanya untuk fasad dekat kamera.

### Bangunan (`building()`) dari registry
- Input murni data registry canon: x,z,w,d,h,warna,trim,ID (17 bangunan).
  Builder tidak tahu cerita; registry satu sumber koordinat.
- Badan bevel + plinth + cornice + parapet + unit atap: siluet berlapis
  mencegah "kotak polos". Bangunan tinggi: lantai tiap ±2,7 m, jendela
  4 sisi dengan lebar mengikuti w/n, kaca 3 warna bergilir (j+l)%3,
  band trim antar lantai. Bangunan rendah (toko): etalase besar, awning +
  tiang, papan nama trim, jendela kecil di atas.
- Scenery latar: 16 bangunan `scenery_*` seed tetap (Random(17)) di z=-78/-93
  — deterministik, tidak menimpa ID canon. Pelajaran: latar boleh prosedural
  asal seed dikunci dan namespace-nya terpisah dari canon.

### Kota, rumah, interior
- Kota: tanah, jalan utama + persimpangan, trotoar+curb, marka putus-putus
  (dilewati di persimpangan |z|>6), crosswalk, pohon+lampu berpasangan
  ritmis, 3 mobil parkir. Ritme berulang = kota terbaca; variasi warna
  kecil mencegah monoton.
- Rumah: badan 10,4×8,2×3,1 m, atap gable, pintu di x=2,65 (canon Batch05),
  teras+atap+tiang, jendela fisik. Rumah tetangga = fungsi sama, warna/grup
  beda. Satu fungsi parametrik untuk semua rumah.
- Interior = stage lokal terpisah (bukan traversal): `room()` lantai ubin
  dengan grout garis tipis, dinding belakang+kiri+kanan, plafon, baseboard;
  dinding depan sengaja tidak ada (cutaway untuk kamera). Kamar: tempat
  tidur berlapis (rangka/matras/duvet/bantal/headboard), meja+laptop+HP+buku,
  lemari, karpet, tirai. Supermarket: 4 rak × 4 tingkat × produk bevel
  dua sisi warna bergilir (sumber 12.584 segitiga), checkout, cooler
  berjendela, lampu plafon. Lab: 4 bench+monitor, 2 pod ECHO bevel berlapis
  + strip cyan, panel dinding.
- Pelajaran komposisi interior: furnitur berlapis horizontal (dasar→isi→atas)
  dan properti kecil di permukaan (buku, HP, laptop) membuat skala manusia
  terbaca; ruangan kosong terasa seperti diorama.

### Renderer CPU (`render.py`)
- Basis kamera dari eye/target (forward/right/up), transform semua segitiga
  ke ruang kamera, clipping near-plane per segitiga (Sutherland, poligon
  maks 4 titik → fan), proyeksi perspektif focal dari FOV 48°.
- Raster barycentric per pixel dengan **reciprocal depth (1/z)**: interpolasi
  1/z benar secara perspektif; pixel menang bila 1/z lebih besar. Ini
  menyelesaikan akar salah oklusi painter sorting Batch05–07: urutan gambar
  tidak lagi penting (tes paket: dua urutan segitiga, hasil sama).
- Shading 07A sengaja primitif: normal dibalik menghadap kamera (abs-facing,
  tidak ada backface culling), diffuse 0,65+0,35·max(0,n·l), fog eksponensial
  jarak. Semua permukaan terlihat dari dua sisi — aman untuk cutaway,
  tapi boros dan tidak ada bayangan.
- Sprite karakter: PNG alpha, skala dari tinggi dunia/focal/jarak, uji depth
  hanya di satu bidang anchor (seluruh sprite satu kedalaman). Kelemahan:
  karakter tidak bisa sebagian tertutup objek di kedalaman berbeda, dan
  tidak menerima cahaya scene (07B menambal sebagian).
- GLB: ekspor per grup, vertex non-indexed (vertex diduplikasi per segitiga
  → city 12,3 MB), vertex color, normal, material double-sided rough 0,92
  nonmetallic. Reimport count cocok menurut laporan. Produksi sendiri:
  index geometry + merge grup statis untuk memangkas ukuran jauh.

### Kamera (`scene.py`)
6 shot × 2 detik, data (scene, label, eyeA→eyeB, targetA→targetB),
interpolasi smoothstep u²(3-2u) — mulai/berhenti lembut tanpa overshoot.
Gerakan kecil dan bertujuan (aerial reveal, street dolly, masuk kamar).
07C nanti memperdalam; fondasinya: shot = data, bukan kode per shot.

## 3. 07B pencahayaan — cara membangunnya

### Penamaan emissive = jembatan geometri→cahaya
Satu-satunya perubahan world.py: kaca dan fixture diberi nama grup
`glass:<grup>:<x>:<y>:<z>:<sisi>` dan `emit:<jenis>:...`
(street/head/tail/porch/ceiling/screen/pod/panel). Dari nama itu
`mesh_data()` menurunkan tag material 1–8 dan daftar lampu lokal
(posisi = centroid grup, arah, radius, power, warna, cone cutoff, jenis).
Pelajaran besar: **lampu lahir dari geometri yang terlihat** — pool cahaya
selalu menempel pada fixture-nya, tidak ada lampu melayang/overlay layar.
Registry cahaya diekspor JSON (city 20 lampu, residential 5, bedroom 1,
supermarket 4, lab 8) untuk porting ke runtime produksi.

- Jendela menyala dipilih deterministik: hash SHA-256 nama grup %100 < 68
  → 68% pane menyala malam (city 1.516 menyala vs 635 mati). Deterministik
  antar render, terlihat acak, tanpa menyimpan daftar. Catatan naratif:
  untuk kota kosong EP01–03 jendela menyala sebanyak ini salah cerita —
  produksi perlu state terpisah (snapshot beku: sedikit/tidak ada jendela
  hidup; EP12 kota hidup: banyak). `power=0` hanya mematikan fixture
  jalan/kendaraan, BUKAN jendela — jebakan yang harus diingat.
- Rumah: kaca selalu tag menyala; jendela kamar tag khusus aperture (3);
  cooler supermarket ikut terhitung glass (5 grup) — detail yang mudah
  terlewat saat porting.

### G-buffer dari rasterizer yang sama
Tiga pass raster (albedo, normal terkuantisasi 8-bit, tag) masing-masing
dengan z-buffer sendiri menghasilkan per pixel: albedo, depth, jarak,
posisi dunia (ray kamera × jarak), normal, tag, AO. Karena geometri dan
kamera statis per shot, G-buffer + lampu lokal + haze dihitung **sekali**,
lalu `frame(day,warm,power,pulse)` hanya mengomposit — animasi cahaya
13 detik murah. Konsekuensi jujur: kamera 07B diam di titik tengah shot;
kamera bergerak (07C) berarti G-buffer dihitung ulang per frame — di CPU
mahal, di GPU (Three.js/WebGL) wajar. Ini alasan teknis terkuat untuk
porting ke GPU, bukan sekadar "lebih bagus".

### Matahari + shadow map sungguhan
Arah matahari tetap SUN≈(-0,59,0,72,0,38). Shadow map ortografis 1024²
diraster dari geometri (bukan bayangan lukisan), sampling 7 tap + blur
Gaussian, bias bergantung sudut normal-matahari (0,095+0,11(1-n·l)) untuk
melawan acne. Hanya eksterior (city/residential). Tes paket: 40.797 pixel
bayangan, delta jalan terang-vs-mati 15,6, jendela malam 13.402 pixel.
Interior matahari dilemahkan (direct ×0,10) dan diganti lampu plafon —
keputusan artistik yang benar untuk cutaway.

### Lampu lokal point/cone di permukaan dunia
Per lampu: vektor ke permukaan, cone angular falloff ((cos-cut)/(1-cut))^0,8,
jarak falloff (1-d/r)²/(0,65+(d/r)²), respons normal (0,85·n·l+0,15 —
lantai 0,15 agar permukaan membelakangi tetap dapat sedikit cahaya).
Parameter per jenis: street radius 10 power 3,1 hangat; headlight radius
15 power 3,2 cone sempit 0,91 mengarah ke depan-bawah; porch kecil;
ceiling dingin menyebar; screen cyan radius 2,7. **Tidak shadow-mapped**:
cahaya bisa bocor menembus objek — batas yang dinyatakan paket sendiri.
Produksi: batasi radius/cone, atau shadow map per lampu penting saja.

### Atmosfer
- Haze berkas: sampel 5 titik sepanjang ray pandang di sekitar titik
  terdekat ke lampu street/head, berhenti di permukaan opak — scattering
  semu yang membuat kerucut lampu terbaca di udara malam.
- Shaft jendela kamar analitik: aperture persegi di bidang jendela
  diproyeksikan sepanjang vektor matahari ke permukaan + scatter sepanjang
  ray; jujur disebut emulasi karena kaca kamar solid dekoratif.
- AO screen-space: bandingkan depth 8 tetangga offset; gelapkan celah
  dekat permukaan lain (maks 25%) + blur. Murah, tapi `np.roll` membungkus
  tepi layar (artefak tepi) dan bukan GI.
- Fog kedalaman, langit gradien, bloom selektif (threshold 0,72 + emissive,
  blur dua skala), roll-off highlight lunak di atas 0,8, vignette 12%.
  Semua kontrol artistik RGB, bukan fotometri terkalibrasi.

### Parameter frame = bahasa penyutradaraan cahaya
`day` 0–1 (ambient/sky/fog/direct/jendela berinterpolasi), `warm`
(senja: matahari+langit oranye), `power` (fixture lokal), `pulse`
(sistem ECHO bernapas). Rencana shot paket membuktikan kosakatanya:
kota day→night dengan warm memuncak di tengah (sin πu), headlight naik,
blue hour rumah, matahari kamar menguat, fluorescent market, pulse lab.
Untuk produksi: parameter ini dipetakan dari beat cerita per shot
(mis. EP05 jam 03:17 → power flicker; EP11 klimaks → pulse + power turun),
bukan animasi dekoratif.

### Karakter di dalam cahaya
Sprite diberi tint level mengikuti day dan contact shadow elips di lantai
dunia (gaussian di sekitar anchor, hanya pixel lantai y≈0) — karakter
"menapak", tidak melayang. Batas: sprite tidak menerima lampu lokal/shadow
map, arah cahaya wajah tidak berubah; rig Batch02 + lighting karakter
adalah pekerjaan integrasi, bukan sudah selesai.

## 4. Kritik visual preview (mata sendiri)
- Malam kota jauh lebih sinematik: jendela hangat selektif, pool lampu
  jalan/headlight menempel di aspal, langit dalam. Ini lompatan terbesar.
- Pagi kota justru pucat berkabut (fog+ambient tinggi) — fasad kehilangan
  kontras; untuk EP01 pagi cerah-sunyi perlu fog lebih tipis/ambient turun.
- Foreground jalan bawah frame besar dan kosong gelap di shot aerial —
  komposisi 07C harus mengisi/menggeser, bukan cahaya yang salah.
- Kamar: shaft matahari + jendela terang bekerja, tapi Adam tetap datar
  terang dibanding ruangan — tint belum cukup menyatukan.
- Lab: layar cyan + pulse bagus; lampu plafon meledak jadi segitiga putih
  besar di tepi atas frame (bloom+emissive plafon dekat kamera) — perlu
  cap emissive plafon / komposisi kamera.
- Mobil masih boxy bevel; headlight menyelamatkan keterbacaan malam.
- Jendela menyala 68% di kota yang ceritanya kosong: secara visual hidup,
  secara naratif harus dikendalikan state (lihat §3).

## 5. Cara pakai untuk produksi sendiri (bukan menyalin)
1. Tulis builder dunia sendiri di TypeScript (Three.js di dalam Remotion
   atau adapter setara) dengan konvensi yang sama: registry canon →
   primitif tergrup semantik → nama `glass:`/`emit:` → registry lampu.
   Jangan impor GLB 07A apa adanya sebagai aset final (non-indexed,
   tanpa grup emissive baru); regenerasi dari builder agar grup lampu ada.
2. LOD jendela: dekat = frame+kaca+mullion+sill; jauh = frame+kaca;
   sangat jauh = pane emissive saja. Target city jauh di bawah 140k segitiga.
3. State cahaya per episode/shot sebagai data {day,warm,power,pulse,
   windowLitRatio} di shot list; windowLitRatio menggantikan hash 68%
   tetap (kosong≈0–0,1, hidup≈0,6). Hash deterministik tetap dipakai
   untuk memilih pane mana, rasio yang berubah.
4. Shadow map matahari untuk eksterior; lampu lokal tanpa shadow dengan
   radius/cone disiplin; satu-dua lampu hero (headlight mobil kosong EP01,
   pod ECHO) boleh shadow bila bocor terlihat.
5. Karakter rig Batch02 sebagai billboard ber-depth per bagian atau mesh;
   minimal tint scene + contact shadow + rim dari arah lampu dominan.
6. Verifikasi di runtime produksi aktual 1080×1920 (bukan preview CPU
   360×640): frame time, bloom, teks HUD 07D di atas cahaya malam.
7. Tetap HOLD: integrasi menunggu 07C/07D + benchmark akhir disetujui CEO.

## 6. Batas yang tidak boleh diklaim
Bukan Remotion/WebGL/Three.js teruji; bukan path tracing/GI/refleksi;
lampu lokal bocor; AO aproksimasi tepi; kamera 07B diam; karakter sprite
statis; interior stage lokal belum traversable; cermin EP04 belum ada;
angka paket belum diverifikasi eksekusi Muse.


---

## BATCH07B-PELAJARAN.md

# Batch 07B — Advanced Lighting & Atmosphere (2026-12-07)

Status: LIGHTING REVIEW, belum production-approved. Produksi HOLD.

## Paket
- Sumber: `workspace/user/files/AEYDAM_Batch07B_Advanced_Lighting_v1_33_vt1j.zip`
- Ekstrak: `aeydam-universe-ch01/batch07b/`
- Isi terdaftar: 35 file, 0 symlink. Termasuk preview MP4, contact sheet,
  perbandingan before/after dan kota pagi/sore/malam, registry, serta source.
- Fondasi Batch 01–07 dan 07A dipertahankan; paket ini tahap pencahayaan
  sinematik sebelum 07C kamera/VFX dan 07D HUD/tipografi.

## Pengamatan visual preview CEO
- Kota Arunika ditampilkan dalam suasana pagi, sore, dan malam dengan palet
  langit dan fasad yang berubah mengikuti waktu.
- Malam hari jendela gedung menyala hangat tidak seragam, lampu jalan dan
  lampu kendaraan membentuk titik cahaya lokal di permukaan jalan.
- Interior kamar menerima cahaya jendela terarah; supermarket memakai cahaya
  plafon merata; laboratorium memakai aksen layar cyan kontras dengan gelap.
- Perbandingan before/after menunjukkan pencahayaan adalah lapisan di atas
  geometri 07A, bukan penggantian desain kota/karakter.

## Pelajaran untuk produksi nanti
- Pisahkan geometri (07A) dari pencahayaan/atmosfer (07B): scene, registry
  lokasi, dan ID canon yang sama harus bisa tampil pagi/sore/malam tanpa
  menggambar ulang lingkungan.
- Sumber cahaya harus punya identitas dan posisi dunia (jendela, lampu jalan,
  kendaraan, plafon, layar) supaya pool cahaya menempel pada permukaan dan
  bergerak benar terhadap kamera, bukan overlay layar.
- Kontras kota kosong vs kota hidup (EP01 vs EP12) dapat diperkuat lewat
  jendela/lampu yang menyala selektif, tetap menjaga canon snapshot 03:17
  untuk jam pasif.
- Interior dan eksterior butuh preset berbeda: cahaya jendela kamar, plafon
  supermarket, dan layar lab tidak boleh memakai satu palet generik.
- Pencahayaan belum menyelesaikan kamera smooth/VFX (07C) maupun HUD atas
  dan subtitle dinamis (07D); jangan klaim benchmark final dari tahap ini.

## Verifikasi
- Ekstraksi selesai, 35 file, 0 symlink.
- Eksekusi/instalasi/uji/render paket DITAHAN: hasil pemeriksaan file paket
  ditandai pemeriksaan keamanan sistem. Sesuai instruksi tugas, eksekusi
  hanya bila lolos keamanan, jadi tidak dijalankan.
- Belum ada angka render/uji Batch 07B yang terverifikasi dari eksekusi Muse.
- Perlu izin eksplisit CEO dalam kata-kata sederhana setelah pemberitahuan
  keamanan ini bila eksekusi tetap ingin dilanjutkan.


---

## BATCH07C-PELAJARAN.md

# Batch 07C — Cinematic Camera & Visual Effects (bedah mendalam, 2026-12-07)

Status: CAMERA/VFX REVIEW, produksi HOLD. Paket diekstrak ke
`batch07c/` (43 file, 0 symlink). Seluruh source dibaca baris demi baris
(camera/cinematic/vfx/lighting/render/scene/geometry/world/build/preview,
README, test-results, camera-frames). Kode paket TIDAK dieksekusi Muse;
angka di bawah dari laporan paket, belum verifikasi render ulang Muse.
Subprocess hanya ffmpeg/ffprobe di tools/build.py; tidak ada jaringan/eval.

## Isi paket
Benchmark CPU 10 detik 30fps 288x512 silent, 4 shot di atas geometri 07A +
lighting 07B: crane reveal kota malam 2,5d, street dolly 2d, rack focus
kamar 2,5d, lab reveal+spotlight 3d. Bukan Remotion/Three.js/WebGL,
bukan episode, karakter/mobil statis, tanpa subtitle (07D).

## Kamera sebagai data penyutradaraan (src/camera.py)
- `Shot` frozen dataclass: name, label, seconds, eye (3 titik kontrol),
  target (3 titik), focus (2 titik dunia), day/warm/power (state cahaya
  07B), aperture, effect, handheld. Satu record = seluruh keputusan shot:
  gerak + cahaya + fokus + efek. Ini skema shot produksi yang benar.
- Jalur eye dan target masing-masing quadratic Bezier ruang dunia
  (start, midpoint lengkung, end) — bukan zoom gambar. Midpoint tidak
  dilewati kamera, hanya menarik lengkung; crane naik+mundur sambil
  target naik pelan = reveal berparalaks nyata.
- Easing quintic smootherstep x^3(10-15x+6x^2): kecepatan DAN akselerasi
  nol di kedua ujung, lebih halus dari smoothstep kubik 07A. Catatan:
  u=ease(t) lalu bezier(u) = easing ganda pada parameter jalur; profil
  kecepatan gabungan, bukan arc-length konstan. Tes membuktikan speed
  ujung <5% speed maksimum.
- Fokus terpisah dari target: dua titik dunia (jendela -> Adam), interpolasi
  v=ease((t-0.24)/0.53) sehingga rack mulai 24%, selesai 77%, tahan di
  awal/akhir untuk membaca beat. Jarak fokus = proyeksi titik ke sumbu
  forward kamera (mat[:,2]), bukan jarak Euclidean — bidang fokus tegak
  lurus sumbu pandang, benar secara optik.
- Handheld hanya lab, amplitudo 0,009 m, envelope sin(pi t)^2 (nol di
  ujung), sinus deterministik frekuensi 13/19, tanpa noise acak per frame.
  Micro-drift terkendali, bukan goyang.
- FOV vertikal tetap 48 derajat di semua shot; project() focal =
  h/2/tan(24 derajat), clamp z 0,09. follow_target hanya helper offset
  murni, dites sintetis, belum tracking aktor bergerak.

## Integrasi per frame (src/cinematic.py)
Urutan efek disengaja: lighting 07B -> dust -> motion blur -> depth of
field -> spotlight -> transition fade. Dust sebelum blur/DOF agar ikut
kabur; spotlight sesudah DOF agar ring editorial tetap tajam; fade paling
akhir. Pulse lab 0,8+0,16 sin^2 menghidupkan layar.
Konsekuensi biaya: LightingShot baru tiap frame = G-buffer dihitung ulang
tiap frame (optimasi statis 07B hilang begitu kamera bergerak); mesh_data
dan shadowmap sekali per shot. Ini alasan teknis terkuat porting GPU.

## Optimasi lighting (src/lighting.py)
- Satu pass face-ID 24-bit (ID segitiga diencode RGB, depth-tested)
  menggantikan 3 pass albedo/normal/tag 07B; decode via lookup indeks.
- visual_depth mencatat kedalaman billboard karakter (alpha>0,5) di atas
  depth geometri, sehingga DOF/motion blur/spotlight memperlakukan
  karakter sebagai permukaan. Batas lama tetap: satu bidang depth,
  karakter tak bisa tertutup sebagian.

## VFX (src/vfx.py)
- Depth of field: CoC dari selisih inverse-depth |inv - 1/focus| *
  aperture * w * 0,22, cap 6px. Aperture per shot: kota 0,03 (hampir
  nol), dolly 0,08, rack 1,15, lab 0,65. Anti-bleed: 8 band inverse-depth,
  blur ternormalisasi per band (blur(src*mask)/blur(mask)), dua radius
  Gaussian 2,2/5,0 diblend kontinu menurut CoC, fallback piksel asli bila
  bobot band rendah. Bukan bokeh fisik; band kasar bisa halo di tepi.
  Jebakan skala: cap 6px tetap di 1080 akan relatif jauh lebih lemah
  daripada di 288 — cap dan radius wajib diskalakan resolusi.
- Motion blur kamera: titik dunia direkonstruksi dari depth+ray, lalu
  direproyeksi ke kamera subframe t +/-0,1625 dan +/-0,325 frame
  (shutter 0,65), gather sample remap, penolakan ghost via toleransi
  depth |other-inv| < 0,014+0,14inv, displacement clamp 9px, peak
  dilaporkan per frame (maks paket 3,88px di dolly). Hanya gerak kamera;
  tanpa gerak objek dan tanpa rekonstruksi disoklusi.
- Dust: 34 mote seed tetap (RNG dibuat ulang tiap frame = posisi dasar
  sama), drift sinus kecil sepanjang garis shaft matahari jendela,
  depth-test terhadap visual_depth, layer aditif diblur. Partikel
  berjangkar dunia, bukan overlay layar.
- Spotlight: anchor dunia monitor lab, cek visibilitas depth sebelum
  menggambar, radius focal*0,65/z di-clamp 0,10-0,18 lebar layar, luar
  lingkaran digelapkan 28% smooth, ring Gaussian cyan. Muncul
  ease((t-0.55)/0.30). Overlay editorial penunjuk bukti, bukan lampu
  fisik — pola house/sun benchmark: spotlight mengikuti koordinat objek.
- Transition: dip-to-black 7 frame selektif (shot2 out, shot3 in, shot4
  out), tanpa sample kecepatan lintas shot.

## Tes paket (tools/build.py, test-results.json)
Deterministik frame sama persis, world travel >0,2 (crane 10,02 m,
dolly 7,37 m, rack 1,15 m, lab 1,97 m), fokus di depan kamera, speed
ujung <5% maksimum, delta efek on/off, highlight lab terlihat, rack
focus berubah >1 m (7,20 -> 4,16), unit test DOF dua permukaan,
follow_target PASS, 300 frame metadata kamera, video 288x512 30fps 10d.
camera-frames.json = pose/fokus/blur/highlight tiap frame, pola audit
yang wajib ditiru produksi.

## Kritik visual saya (contact sheet)
Crane/dolly malam kuat, tapi jendela menyala 68% warisan 07B tetap salah
naratif untuk kota kosong dan foreground jalan gelap kosong besar.
Rack focus bekerja (jendela tajam -> Adam tajam) namun Adam sprite datar
dan kamar pucat. Lab: ring spotlight jelas, plafon bloom segitiga putih
meledak, karakter kecil. Preview 288x512 belum bukti kualitas 1080x1920.

## Cara pakai produksi sendiri
1. Skema shot TypeScript: eyePath/targetPath Bezier, focusTrack berjangkar
   entitas (bukan koordinat mentah) dengan jendela waktu rack, aperture,
   state cahaya {day,warm,power,pulse,windowLitRatio}, cue efek.
2. Quintic easing + Bezier, tapi uji profil kecepatan; pertimbangkan
   parameterisasi arc-length bila gerak terasa menahan di tengah.
3. DOF/motion blur di GPU shader dari depth+velocity buffer (termasuk
   gerak objek), CoC diskalakan resolusi, verifikasi 1080x1920 aktual.
4. Dust partikel depth-tested; spotlight anchor dunia untuk insert bukti;
   handheld noise seeded amplitudo milimeter.
5. Metadata kamera per frame + tes deterministik/kecepatan/fokus seperti
   paket, sebelum klaim sinematik apa pun.

Menunggu 07D HUD/typography lalu Batch 08 integrasi + validasi engine
target nyata. Produksi HOLD.


---

## BATCH07D-PELAJARAN.md

# Batch 07D — Narrative HUD & Typography v1.2 CENTERED (bedah mendalam, 2026-12-07)

Status: HUD REVIEW, produksi HOLD. Paket diekstrak ke `batch07d/`
(41 file, 0 symlink). Seluruh source dibaca baris demi baris
(src/hud.py, alignment.py, voice.py, tools/build.py, overlay.py,
3 file tes, README, storyboard, subtitle-cues, test-results, Preview.html)
dan contact sheet dilihat. Kode paket TIDAK dieksekusi Muse; angka di
bawah dari laporan paket. Subprocess hanya fc-match + ffmpeg/ffprobe;
tidak ada jaringan/eval/kredensial. Catatan lingkungan Muse: Lato Black
belum terpasang (fc-match jatuh ke Noto Sans Black dan hud.py memang
menolak fallback itu), Inter tersedia; font tidak disertakan paket.

## Isi paket
Montase non-canon 10 detik 540x960 300 frame 30fps: background video 07C
288x512 di-upscale Lanczos, teks diraster native di resolusi output.
4 shot kota/jalan/kamar/lab, 4 cue narator eSpeak, 15 event kata, stem
WAV terpisah, overlay transparan 1080x1920. Bukan Remotion (eksplisit
NOT TESTED), bukan episode, hari/jam contoh bukan timeline canon,
tidak ada geometri/animasi karakter baru. v1.0/v1.1 superseded oleh
v1.2 CENTERED: semua rata tengah, subtitle kecil transparan posisi tetap.

## Arsitektur: overlay sebagai panggung terpisah
- Koordinat logis 1080x1920, skala s=width/1080; satu fungsi
  layout(meta,cue,t) -> (gambar RGBA, metrik) murni dari data+frame.
  compose() menempel overlay ke background renderer apa pun; CLI
  overlay.py mengekspor PNG transparan per frame (--no-header/
  --no-subtitle independen). Ini pola benar: HUD tidak tahu geometri,
  kamera, atau lighting; Batch 08 tinggal memilih porting ke
  React/Remotion atau compositing offline.
- Data, bukan hardcode: storyboard.json (title/chapter/episode, shot
  start/end, location/day/time, voice/voice_start) dan
  subtitle-cues.json (cue id/speaker/text/start/end absolut detik,
  words[] text/start/end). Story Memory wajib memasok metadata asli.
- STYLE sebagai token desain tunggal: subtitle_center (540,1500),
  font 50 min 42, panel_alpha 90, highlight_alpha 235, fade 0,12d,
  header_center_x 540, header_enter 0,42d, metadata_enter 0,26d,
  word_pulse 0,045. SAFE left 66 right 900 top 68 bottom 1584.
- Metrik dikembalikan tiap layout (active, boxes, rows, center,
  font_size, title/metadata bounds+entry) sehingga tes bisa membuktikan
  geometri tanpa melihat piksel — pola audit yang wajib ditiru.

## Header naratif (informasi cerita di atas)
- Gradien krem feathered: alpha 227 penuh sampai y=165, lalu smoothstep
  turun ke 0 di y=380. Tiga baris rata tengah x=540: identitas
  "AEYDAM UNIVERSE · FIKSI / CH.01 · EP.xx" (Inter ExtraBold 26 +
  Medium 24), judul Lato Black uppercase adaptif 79→45 langkah 2 agar
  muat lebar 930 satu baris, kata terakhir aksen terracotta #A8422A
  sisanya navy #172434, bayangan offset+blur; baris metadata lokasi
  ExtraBold 28 + kapsul navy "HARI xx · hh.mm" 25 dengan titik status
  kuning berdenyut sin^2 periode 2,1d + halo.
- Animasi masuk: ease-out kubik, identitas+judul 420ms dengan travel
  vertikal 5/10px, metadata 260ms per pergantian shot travel 8px;
  layer dirender terpisah lalu alpha dikalikan. Metadata berubah tepat
  di cut shot, bukan meluncur antar-lokasi.
- Judul diukur per kata+gap agar yang rata tengah adalah tinta visual,
  bukan kotak teks; sama untuk grup lokasi+kapsul diukur sebagai satu
  grup lalu ditengahkan (bukan label kiri/kanan tepi).

## Subtitle dinamis (inti pelajaran)
- Posisi TETAP: pusat panel (540,1500) = 78% tinggi, per-shot
  subtitle_y sengaja diabaikan (dites). Stabilitas posisi mengalahkan
  adaptasi per shot; konsekuensinya komposisi shot wajib mengosongkan
  zona itu dari wajah/petunjuk/properti penting.
- Token slot anti-geser: lebar tiap kata diukur max(Inter Medium,
  Inter ExtraBold) sebelum wrap, jadi kata aktif menebal tanpa menggeser
  kata lain atau panel. Panel juga tetap identik lintas highlight
  (dites byte/box). Ini pelajaran terpenting 07D.
- Wrap maks lebar 670 (menyisakan rel kanan platform), maks 2 baris,
  font turun 50→42 langkah 2; lebih dari itu error "split cue" —
  memaksa pemecahan frasa di naskah, bukan mengecilkan teks tanpa batas.
  Kata tunggal >670 juga error.
- Panel kapsul gelap alpha 90/255 (~35%), radius 27, feather blur 2px,
  outline krem alpha 28: bukan slab hitam opak. Keterbacaan ditopang
  bayangan teks blur + stroke tipis, bukan panel pekat.
- Kata aktif: kapsul kuning hangat alpha 210→235 ease smoothstep 85ms,
  teks navy ExtraBold, pulse ukuran 4,5% sin(pi*elapsed/0,18), halo
  kuning blur. Kata lain putih Medium. Cue fade in/out 120ms.
- 50px di 1080 ≈ 16-17px ekuivalen di layar HP 360dp: terbaca tapi
  ramping; panel 35% di atas adegan terang mengandalkan bayangan —
  tes paket hanya geometri, belum kontras/luminans latar.

## Alignment: kata dari audio aktual, gagal tertutup
- alignment.py words_from_elevenlabs(): menerima alignment atau
  normalized_alignment dari respons ElevenLabs convert-with-timestamps,
  validasi panjang array sama, karakter tunggal, timestamp finite
  0<=start<=end dan monoton, lalu kelompokkan karakter per \S+ menjadi
  kata dengan end=max char-end + offset adegan. Tanpa alignment =
  ValueError, tidak ada timing tebakan. Dites hanya fixture sintetis;
  belum panggilan API nyata.
- eSpeak voice.py: callback ctypes event WORD onset per kata, end =
  onset berikutnya atau akhir ujaran, jadi jeda ditahan highlight.
  Hanya uji timing; produksi tetap ElevenLabs voice registry.
- validate_cues(): cue dan kata berurutan tidak tumpang tindih di
  dalam durasi. active_word(): start<=t<end.
- Batas: alignment kata untuk subtitle, BUKAN fonem/viseme lip-sync
  (itu jalur Batch 03 dari audio final). normalized text bisa beda
  dari naskah (angka "03.17", tanda baca menempel token) wajib review;
  tidak ada cek karakter-vs-naskah dan tidak ada diarization pembicara.

## Build & tes paket
- build.py: synth eSpeak per shot, resample linear ke 48kHz, normalisasi
  per baris, musik pad sinus sintetis, stem line/narrator/music/mix,
  pipe rawvideo ffmpeg decode 07C -> Pillow compose -> encode x264
  crf19 + AAC, sampel frame + base + overlay, contact sheet,
  before/after, assert safe area tiap frame, fixture alignment,
  ffprobe 300 frame, peak audio 0,77.
- Tes: 12 judul Chapter 01 x 2 resolusi rata tengah dalam bounds,
  midpoint 15 kata active benar, overlay 1080 deterministik byte sama,
  panel tetap lintas kata, pusat subtitle tetap semua shot, legacy
  subtitle_y diabaikan, dua baris aman di 540+1080, animasi header/
  metadata/highlight berubah antar-frame tapi box tetap.
- Kelemahan tes: menulis ulang test-results.json (efek samping),
  tanpa uji kontras/keterbacaan, tanpa safe area platform nyata,
  tanpa dialog panjang/pembicara ganda, tanpa font terpasang di
  lingkungan Muse, alignment sintetis saja.

## Kritik saya
1. Header persisten ~20% tinggi frame (gradien sampai y=380) dengan
   judul episode terus-menerus terasa poster editorial dan bertabrakan
   dengan Bible "sedikit teks, branding maks ~1 detik". Target CEO
   "informasi cerita di atas" terpenuhi, tapi Batch 08 wajib A/B:
   persisten penuh vs judul masuk 2-3 detik lalu menyusut jadi
   lokasi/waktu saja. Keputusan CEO, bukan saya ubah sendiri.
2. Inkonsistensi safe area: subtitle dibatasi right=900, header judul
   lebar 930 (75-1005) melewati batas kanan yang sama; UI atas TikTok/
   Shorts/Reels berbeda-beda. Safe area paket konservatif, bukan
   jaminan platform — wajib uji crop per platform di HP.
3. Field speaker ada di cue tapi HUD tidak memakainya. Dialog
   Adam/Raka/Nara/ECHO butuh pembeda pembicara (aksen warna per
   karakter dan/atau nama hanya saat offscreen/ambigu; ECHO gaya
   sistem sendiri) tanpa mengubah posisi tetap.
4. Highlight karaoke tiap kata cocok narator, untuk dialog drama bisa
   terasa caption TikTok dan mengalihkan dari akting; pertimbangkan
   intensitas per jenis cue (narasi penuh, dialog lebih halus).
5. Semantik HARI/jam HUD harus didefinisikan Story Memory: waktu sesi
   simulasi, bukan jam pasif snapshot 03.17; salah label = bocor
   spoiler/konflik canon. Label FIKSI sudah benar dipertahankan.
6. Aksen kata terakhir judul arbitrer secara gramatikal; untuk judul
   seperti "Rekaman Pukul 03.17" aksen jatuh di angka — cek per judul.
7. Panel transparan di adegan pagi terang (kamar) paling lemah
   kontrasnya di contact sheet; produksi perlu alpha adaptif dari
   luminans latar di belakang panel + uji kontras terukur.
8. Background upscale 288 dan Adam sprite datar warisan 07C: HUD rapi
   tidak membuktikan kualitas frame 1080 final.

## Cara pakai produksi sendiri
1. Komponen HUD React/Remotion dari token STYLE + skema storyboard/cue
   yang sama; teks diraster native 1080, font Lato Black + Inter
   Medium/ExtraBold di-embed (lisensi OFL, file tidak dari paket).
2. Token slot diukur dua weight sebelum render (canvas measureText
   atau precompute), panel+pusat dikunci tes seperti paket.
3. Cue dari ElevenLabs convert-with-timestamps audio final + offset
   penempatan baris; validasi vs naskah, review normalisasi angka/
   tanda baca; pecah frasa <=2 baris, cek kecepatan baca (CPS) dan
   durasi minimum cue; viseme lip-sync jalur terpisah.
4. Pembeda pembicara per karakter, alpha panel adaptif luminans,
   safe area per platform diuji di HP, komposisi shot mengosongkan
   zona subtitle y=1500 dan zona header.
5. Keputusan CEO sebelum Batch 08 dikunci: header persisten vs
   menyusut, intensitas highlight dialog vs narasi.

07A geometri + 07B cahaya + 07C kamera/VFX + 07D HUD lengkap.
Menunggu Batch 08 Final Integration & Benchmark + persetujuan CEO.
Produksi HOLD.


---

## MASTER-SDK-PELAJARAN.md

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

