# Kamera Sinematik & VFX

## Shot adalah data penyutradaraan

Satu record per shot: posisi mata + target sebagai kurva Bezier ruang
dunia, dua titik fokus, preset cahaya, aperture, efek, handheld.
FOV vertikal tetap (48°) — ukuran shot berubah karena kamera bergerak,
bukan zoom gambar. Dolly/crane menghasilkan parallax nyata; zoom crop
terbaca murah.

- Easing smootherstep (kecepatan dan akselerasi nol di ujung) pada
  parameter Bezier agar gerak kamera mulai/berhenti lembut.
- Rack focus berjendela waktu: tahan fokus awal, pindah, tahan akhir;
  jarak fokus diukur proyeksi sumbu forward.
- Handheld micro-drift deterministik sangat kecil, hanya bila suasana
  membutuhkannya.
- Variasi shot wajib nyata: establishing/extreme wide, wide/medium,
  close-up, two-shot/over-shoulder, POV/insert bukti, tracking/crane.
  Gerak kamera punya fungsi naratif, bukan sekadar zoom.
- Jaga sumbu percakapan, arah layar, eyeline, dan kontinuitas posisi/
  gaze/properti antar shot berurutan. Kamera tidak menembus objek
  tanpa tujuan.

## VFX berjangkar dunia

Urutan efek: lighting → dust → motion blur → depth of field →
spotlight → fade.

- Dust/debu depth-tested dan ikut kabur DOF; partikel hujan/petir
  mengikuti kedalaman scene, bukan overlay layar.
- DOF inverse-depth dengan band blur ternormalisasi anti-bleed;
  billboard karakter dicatat di visual-depth agar diperlakukan sebagai
  permukaan.
- Motion blur reproyeksi subframe dengan penolakan ghost depth.
- Spotlight berjangkar koordinat objek dunia + cek visibilitas;
  spotlight yang mengikuti layar adalah dekorasi tempelan.
- Efek mengikuti narasi: tidak ada confetti/ledakan radial di adegan
  sedih, glitch bertahap sesuai cerita, overlay apa pun yang terlihat
  "ditempel" (skyline, panel melayang tanpa jangkar) adalah cacat
  fatal — perbaiki di kode sebelum render, bukan ditambal sesudahnya.
- Insert UI (ponsel, terminal, panel data) adalah bukti cerita:
  terbaca, satu informasi per beat, dan tidak menggantikan adegan
  secara full-frame terus-menerus.
