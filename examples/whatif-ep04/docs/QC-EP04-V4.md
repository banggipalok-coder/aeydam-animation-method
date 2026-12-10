# QC EP04 v4 — jujur, menunggu verdict Adam

Render: GitHub Actions run 48088427025, 20 chunk, commit 2acd66c.
Semua 20 chunk selesai ±1 menit 26 detik (chunk terlama 70 dtk);
job merge GitHub macet di apt-get >20 menit sehingga dibatalkan —
MP4 final di-merge lokal dari 20 chunk GitHub yang sama dengan
perintah workflow yang sama (renumber timestamp, mux master.wav).
Hasil: 1080×1920, 30fps, 2030 frame, 67,667 dtk, 38,5 MB,
−15,95 LUFS-I, TP −1,42 dBTP. Typecheck + test PASS.

Verifikasi visual (bukan hanya frame-diff):
- Contact sheet 17 scene: tangan terbaca di semua pose, tidak ada
  tangan hilang/menempel kepala; bulan purnama utuh; swarm kecil
  ramping; weker muat; HUD/subtitle EP03 konsisten; papan tegak.
- Strip tiap 2 frame f226–258 (area keluhan 0:08): tangan menyapu
  kontinu, tidak hilang, tidak snap, ukuran stabil.
- Crop tangan f240: telapak + jari utuh di luar siluet kepala.

Skor jujur: **91/100** — di bawah gate EP03 (97), tidak diklaim
lolos. Sisa kekurangan yang masih terlihat: overlay perut masih
terbaca tempelan, proboscis mikro masih dominan diagonal, swarm
kota/closing masih samar, karakter tepi gym terpotong, refleksi
cermin belum sejajar sempurna. Publish hanya setelah verdict Adam.
