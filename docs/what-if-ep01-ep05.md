# AEYDAM What If — EP01 sampai EP05

Semua episode: Remotion native 1080×1920, 30 fps, voice-over ElevenLabs
(suara Roger, konsisten), label AI saat publikasi, render chunk
GitHub Actions (20 chunk). Kode engine representatif ada di
[`../examples/`](../examples/).

## EP01 — Bagaimana Jika Semua Orang Mendapat Rp1 Miliar?

![Contact sheet EP01 — Paket 03 final, QC 88,5/100](what-if/sheets/ep01-contact-sheet.jpg)

*Contact sheet EP01, versi final Paket 03, QC 88,5/100.*
- Paket 03, 2.015 frame, 67,17 detik. QC **88,5/100**, audio −14,49 LUFS.
- Pelajaran: rambut/identitas karakter menyimpang dari master; Adam
  menyetujui sekali ini saja ("anggap saja orang lain, next jangan
  gitu lagi"). Lahir **identity gate**: cek side-by-side melawan master
  sebelum render, siluet rambut/belah tengah dicek pertama.
- Live: YouTube https://youtube.com/shorts/0GJHDpnvUSI ·
  TikTok @aeydmotion EP01 · Instagram
  https://www.instagram.com/aeydmotion/reel/DgpTtt7g-RO/ ·
  Facebook https://www.facebook.com/reel/1735526384750894
- Kode: `examples/whatif-ep01/`

## EP02 — Bagaimana Jika Indonesia Bersalju?

![Contact sheet EP02 — final QC96C, QC 96/100](what-if/sheets/ep02-contact-sheet.jpg)

*Contact sheet EP02, versi final QC96C (overlay-free), QC 96/100.*
- Revisi overlay-free diterbitkan 2026-12-08, QC 96 (lantai saat itu).
- Pelajaran: cek **semua frame MP4 aktual**, bukan stills; dilarang
  overlay tempelan (horizon tempelan harus dihapus dari kode);
  mobil menghadap arah jalan; tidak ada ghost/collision/double-blink;
  HUD rata tengah tanpa pemisah "•".
- Live: YouTube https://youtube.com/shorts/DsgxFPVA6-0 ·
  Instagram https://www.instagram.com/aeydmotion/reel/Dgq6oNppApn/ ·
  Facebook https://www.facebook.com/reel/1878843770124468
- Kode: `examples/whatif-ep02/`

## EP03 — Bagaimana Jika Hujan Lebat 3 Hari Tanpa Berhenti?

![Contact sheet EP03 — final, QC 97/100](what-if/sheets/ep03-contact-sheet.jpg)

*Contact sheet EP03 (60 frame), versi final, QC 97/100.*
- Konteks peringatan BMKG 15 provinsi 8–10 Des 2026 (termasuk
  Sulawesi Utara) — prakiraan/peringatan, bukan kepastian.
- 2.065 frame, 68,9 detik, QC **97/100** — lantai kualitas What If.
  SFX hujan/petir earshot, VO Roger 67,90 detik.
- Live: YouTube https://youtube.com/shorts/pQpsB_JPliA ·
  Instagram https://www.instagram.com/aeydmotion/reel/DgrUcuiBUD5/
  (Facebook: tidak ditemukan di grid reels profil per 2026-12-10)
- Kode: `examples/whatif-ep03/`

## EP04 — Bagaimana Jika Nyamuk Menghisap Lemak, Bukan Darah?

![Contact sheet EP04 — v4 publish, QC 91/100](what-if/sheets/ep04-contact-sheet.jpg)

*Contact sheet EP04 (17 scene), v4 versi publish pengecualian, QC jujur 91/100.*
- VO 67,64 detik. Render pertama diklaim QC 97 dari stills, diterbitkan,
  lalu Adam menemukan glitch + gerakan berulang di hampir semua scene →
  **dihapus dari semua platform dan diperbaiki**. v2/v3 ditolak
  (glitch, tangan aneh, badan nyamuk kebesaran). v4 QC jujur **91/100**
  (di bawah gerbang 97); Adam memberi pengecualian sekali publish
  ("downgrade bgt tapi yauda untuk kali ini pengecualian") — gerbang
  tidak turun karenanya.
- Pelajaran: QC animasi wajib playback/frame berurutan + motion gate
  (snap/jitter/gesture identik/anatomi/tangan ganda = gagal), preview
  gerak penuh dan verdict Adam sebelum publish.
- Live: YouTube https://youtube.com/shorts/wpFSSFhZy6E ·
  Instagram https://www.instagram.com/aeydmotion/reel/DgsacLBMHFk/ ·
  Facebook https://www.facebook.com/reel/1593021762851830 ·
  TikTok @aeydmotion: **belum live** per 2026-12-10 (upload-control
  blocker, kartu Allow tidak muncul; paket manual sudah disiapkan).
- Kode: `examples/whatif-ep04/` (termasuk dokumen diagnosis glitch).

## EP05 — Bagaimana Jika Suami yang Harus Hamil?

![Sheet EP05 — V12 publish, QC 95/100](what-if/sheets/ep05-contact-sheet.jpg)

*Sheet final EP05, V12 versi publish, QC 95/100.*
- 86,60 detik, 2.598 frame. Iterasi QC 88 → 91 → klaim 95 ditarik
  (tangan terbalik/ganda, proporsi) → jujur 92 → orientasi orang
  terbalik diperbaiki (93) → tangan menggenggam nonhuman (94) →
  logo A depan/belakang tidak konsisten: **logo A hanya di dada depan,
  tidak pernah di punggung/profil**. Adam masih menolak; sesuai
  kesepakatan, ZIP source dioper ke ChatGPT dengan prompt akar masalah,
  kembali sebagai **V12**, dirender + QC jujur **95/100**, Adam verdict
  publish 2026-12-10.
- Pelajaran: audit tangan/anatomi/orientasi/proporsi/logo di **semua**
  shot; satu tangan per lengan; bila perbaikan sendiri berulang kali
  masih jelek, oper ZIP untuk perbaikan akar masalah lalu render+QC
  hasil balikannya.
- Live (semua label AI): YouTube https://youtube.com/shorts/-e4vOpdY3fs ·
  TikTok https://www.tiktok.com/@aeydmotion/video/7717520800911199540 ·
  Instagram https://www.instagram.com/aeydmotion/reel/Dgwaf68vZN9/ ·
  Facebook https://www.facebook.com/reel/1709981257449113
- Kode: `examples/whatif-ep05/` (iterasi Muse) dan
  `examples/whatif-ep05-v12/` (versi live hasil perbaikan).
