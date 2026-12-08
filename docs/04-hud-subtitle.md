# HUD & Subtitle

## HUD rata tengah

- Info cerita/judul di atas tengah, rata tengah sejati (ink visual yang
  ditengah, bukan kotak teksnya). Tanpa pemisah "•" yang menggeser
  keseimbangan visual.
- Branding pembuka maksimal ±1 detik terintegrasi hook; header
  persisten besar (±20% frame) terasa seperti poster dan mengganggu
  adegan — kecilkan setelah hook.
- Semantik waktu harus jujur: jam sesi/simulasi dibedakan dari jam
  snapshot cerita (mis. jam pasif berhenti 03.17 sementara ponsel
  menunjukkan jam sesi). HUD tidak boleh mengacaukan kontinuitas.

## Subtitle kata aktif

- Posisi tetap pusat bawah; komposisi shot wajib mengosongkan zona itu
  agar subtitle tidak menimpa tangan/wajah/properti penting.
- **Token slot kata**: lebar slot diukur dari maksimum font medium dan
  extrabold sebelum wrap, sehingga kata aktif menebal tanpa menggeser
  kata lain atau panel. Ini pelajaran terpenting HUD kami.
- Wrap maksimal 2 baris; cue yang tidak muat dipecah, bukan dikecilkan
  sampai tidak terbaca. Panel kapsul transparan ±35% dengan alpha
  adaptif terhadap luminans adegan terang.
- Kata aktif di-highlight mengikuti timing dialog aktual; pembicara
  dibedakan labelnya bila lebih dari satu karakter.

## Alignment

- Timing kata dari audio final: endpoint convert-with-timestamps
  (validasi array monoton/finite) atau ASR lokal word-timestamp.
  Tanpa alignment, gagal tertutup — jangan menebak timing.
- Timing kata untuk subtitle bukan fonem untuk viseme; lip-sync
  memakai event fonem/viseme tersendiri, penutupan M/B/P dijaga.
- Uji safe area platform di HP sungguhan: subtitle/HUD tidak tertutup
  UI TikTok/Reels/Shorts.
