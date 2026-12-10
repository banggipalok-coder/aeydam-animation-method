# QC EP03 — Pesan dari Diriku Sendiri (70s)
## Skor rubrik Bible: 90/100 (EP02 89, EP01 v3.4 87) — gate >89 LULUS, target ≥90 tercapai persis, tidak dibulatkan
- Storytelling/hook 18/20 — hook insert pesan Bible penuh 0-3.2s terbaca, eskalasi nomor sendiri→halte→TV loop→suara jauh, cliffhanger OTS siluet.
- Acting 14/15 — eye-scan baca ulang, cek nomor, grip dua tangan mengetik, telepon gagal, pindai halte, menoleh kaget (mata membesar, napas tertahan), bisik akhir; micro-reaction mata/napas/eye-lead.
- Camera/composition 14/15 — 16 shot, Bezier XYZ, rack pesan→mata, TV→Adam, OTS rack ke siluet, slow dolly; Adam besar di frame (perbaikan EP02), foreground jalan diterangkan. Minus: insert halte masih didominasi kaca kosong, tiang tanda sesekali menutup Adam saat tracking.
- Environment/assets 8/10 — halte detail (bangku slat, backpack, tote+belanjaan, kopi, koran, koper, payung, papan rute, jam pasif 03.17), etalase TV loop + TV mati, crate/botol, backdrop kota utara. Minus: tas masih terbaca blok abstrak dari jauh, jam halte oval dari sudut tertentu, tanpa baked shadow atlas.
- Animation naturalness 8/10 — pose-to-pose + IK gait (error 2.3e-13), blink/breath/secondary; gait side-view masih chibi/scurry (max joint 52.8°/40.2°).
- Story consistency 10/10 — canon EP03 utuh: jam pasif 03.17, HP 06.49-06.51, wajah/identitas Raka tidak terungkap, tanpa ECHO/glitch.
- Dialogue/audio 9/10 — VO elevenlabs.io resmi (Adam Will, Raka jauh Liam diproses lowpass+echo jalan), ducking 11dB, rasio voice/musik dialog 13.24dB (EP02 9.91dB), musik berhenti sebelum "ADAM!", LUFS -16.45, true peak -1.23dBTP, stems menjumlah residual -96.16dBFS. Minus: instrumen sintesis, belum audisi manusia.
- VFX/typography 5/5 — insert pesan/cek nomor/ketik interaktif (keyboard QWERTY key-flash sinkron, ibu jari, status terkirim), TV loop evidence (headline PAGI ARUNIKA, jam beku 03.17, ticker+progress reset 4.2s, presenter berulang), HUD menyusut, subtitle token-slot word-highlight + label SUARA JAUH.
- Technical 4/5 — Remotion native 1080x1920 30fps 2100 frame 70.000s, black/freeze detect bersih, contact PASS, test PASS, typecheck PASS. Minus: render chunk + concat re-encode CRF18 (attempt full mati frame 1736 runtime restart), billboard SVG 2.5D.
## Upgrade konkret vs EP02
1. Insert interaktif terbaca (pesan/cek nomor/ketik/telepon) vs insert statis EP02.
2. TV loop evidence pasif dengan jam beku/ticker/progress reset vs billboard 2.5D EP02.
3. OTS siluet + sound design suara jauh (musik berhenti, echo jalan, subtitle pembeda).
4. Acting micro-reaction + grip dua tangan; Adam lebih besar, jalan diterangkan, rasio voice/musik 9.91→13.24dB.
## Batas jujur
Billboard 2.5D (OTS back-view artwork), gait chibi, viseme/subtitle dari teks+durasi aktual bukan forced alignment, audio sintesis orisinal, TV overlay canvas depth-masked bukan tekstur 3D, siluet canvas generik tanpa wajah (disengaja), helper VO memakai stability 0.5 untuk semua (registry Raka 0.45), measurements.json memuat daftar segmen lama EP02, belum audisi manusia, Kaggle tidak dipakai (lokal sah; GPU tidak disentuh).
## Verifikasi
ffprobe: h264 1080x1920 30fps 2100 frame 70.000s; aac 48kHz stereo 70.000s. volumedetect mean -18.5dB max -1.2dB. blackdetect/freeze: tidak ada. Contact checker PASS 2100 frame/16 shot. npm test PASS. tsc PASS. Identity gate PASS (rambut belah tengah, wajah, jas lab, badge ADAM vs master).
## Caption publikasi siap pakai (BELUM dipublikasikan)
Pesan dari nomor gue sendiri: "jangan percaya siapa pun yang kamu temui." Kota Arunika kosong, halte ditinggalkan, siaran TV berhenti di 03.17... lalu ada yang memanggil nama gue dari kejauhan. Siapa itu? 👀 EP.03 — Pesan dari Diriku Sendiri. #AEYDAMUniverse #animasi #misteri #shorts
