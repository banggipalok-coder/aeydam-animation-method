# Batch 02 — Character Rig & Animation v1.0 (pelajaran, 2026-12-06)

Status paket: **ANIMATION REVIEW**, belum production-approved. Produksi HOLD.
Project: `~/workspace/aeydam-universe-ch01/batch02/` (136 file dari ZIP CEO).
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
