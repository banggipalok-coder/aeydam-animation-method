# Render: Chunk Resumable & Mesin Eksternal

## Aturan render truth

- Final selalu Remotion native 1080×1920, 30 fps, H.264 + AAC 48 kHz.
  Preview 720p hanya untuk cek cepat, tidak pernah diklaim final.
- Python/Pillow/FFmpeg untuk aset, encoding, dan QC — bukan pengganti
  render animasi. Klaim engine harus sesuai jalur render sebenarnya:
  bedakan terpasang, tersedia, teruji, diterapkan, dan benar-benar
  me-render.

## Chunk resumable

Render panjang di VM kecil bisa mati karena restart runtime. Pola yang
terbukti:

1. Pecah komposisi menjadi chunk frame (mis. 20 chunk atau 300
   frame/chunk), render tiap chunk sebagai file terpisah.
2. Chunk yang sudah selesai dan terverifikasi jumlah frame-nya tidak
   diulang; interupsi hanya mengulang chunk yang sedang jalan.
3. Gabung chunk (concat) lalu mux stem audio final; verifikasi total
   frame, durasi, dan audio dari MP4 hasil gabungan.
4. Log render disimpan di workspace project, bukan `/tmp`.

## GitHub Actions (jalur utama episode What If)

Workflow contoh ada di `examples/whatif-ep03/.github/workflows/`:

- `workflow_dispatch` dengan input jumlah chunk dan total frame;
  matrix job merender chunk paralel (`--frames=start-end`,
  concurrency 4), artifact per chunk, lalu job merge.
- Cache `node_modules` dan browser Remotion berdasarkan hash lockfile.
- Keunggulan: paralel 20 chunk, tidak membebani CPU lokal. Batas:
  menit Actions dan ukuran artifact; jaga retensi artifact pendek.

## Kaggle CPU (alternatif)

- Notebook CPU (bukan GPU — Remotion terikat CPU/Chromium, GPU tidak
  membantu) 4 core ±31 GB RAM; terverifikasi merender episode penuh
  2.250 frame ±36 menit.
- Kuota GPU mingguan jangan dibakar untuk render CPU. Sesi yang tidak
  dipakai langsung dimatikan agar kuota tidak terbakar idle.
- API tidak memberi progres frame live; output muncul setelah selesai.
  Rencanakan dengan chunk dan kesabaran, bukan polling.

## VPS berbayar (bila volume naik)

CPU virtual berbayar tidak bisa ditempel ke VM yang ada; bentuknya
server terpisah yang diakses via SSH: upload project, render, unduh
hasil — pola yang sama seperti Kaggle/Actions, tetapi mesin sendiri
tanpa antre/kuota. Untuk burst render, VPS shared besar dengan billing
per jam (nyalakan, render, hapus) lebih masuk akal daripada dedicated
vCPU mahal. Benchmark dulu satu episode (detik/frame) sebelum komitmen
bulanan.
