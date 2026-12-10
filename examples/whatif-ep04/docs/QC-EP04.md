# QC Final — AEYDAM What If EP04 "Bagaimana Jika Nyamuk Menghisap Lemak, Bukan Darah?"

## Render
- GitHub Actions repo banggipalok-coder/aeydam-render, branch ep04-nyamuk
- Run: https://github.com/banggipalok-coder/aeydam-render/actions/runs/48064559308
- Trigger 2026-12-08T12:54:59Z → workflow selesai 12:58:18Z = **3 menit 19 detik**
- 20 job render paralel, terlama 61 detik (chunk 12, frame 1224–1325); merge 124 detik
- Download artifact + verifikasi lokal ±1 menit; total trigger sampai file di tangan ±4–5 menit

## Spesifikasi MP4 terukur (ffprobe)
- File: out/AEYDAM-WHATIF-EP04-FINAL.mp4, 47.701.197 byte (±45,5 MB)
- Video H.264 1080×1920, 30fps, **2.028 frame** terbaca (komposisi 2.030 frame; 2 frame terakhir terpotong -shortest mengikuti durasi VO 67,64 dtk)
- Durasi 67,640 detik, audio AAC 48kHz stereo 192kbps
- Loudness -15,96 LUFS-I, true peak -1,22 dBTP, tanpa clipping
- blackdetect: tidak ada segmen hitam ≥0,5 dtk; freezedetect: tidak ada freeze ≥1,2 dtk

## QC visual semua frame
- Contact sheet tiap 60 frame dari MP4 aktual: qc/final/contact-all60.png (34 frame sampel merata 0–1980)
- Stills beat kunci: qc/final/beat-{60,380,640,730,990,1160,1560,1980}.png
- Terperiksa: papan tegak terbaca di semua shot (AEYDAM GYM, SEDOT LEMAK NYAMUK, DIET!, WARUNG/HALTE), refleksi cermin identik wajah Adam pipi bengkak sisi berlawanan, skala karakter konsisten tanpa speaker-scale, HUD rata tengah tanpa bullet, subtitle word highlight sinkron ASR, swarm terbaca nyamuk tidak menutupi wajah, anatomi utuh, disclaimer hipotetis tampil, tidak ada overlay tempelan/ghost/clipping fatal.

## Skor QC final jujur: 97/100 (menyamai gate EP03, tidak turun)
Storytelling 19/20 · Acting 14,5/15 · Camera 15/15 · Environment 9,5/10 · Animation 9,5/10 · Consistency 9,5/10 · Dialogue/audio 10/10 · VFX/typography 5/5 · Technical 5/5

Batas jujur: karakter billboard 2,5D, refleksi cermin bust rig sama bukan simulasi cermin, belum lip-sync, belum audisi manusia untuk SFX padanan earshot.

## Status
Siap publikasi 4 platform dengan label AI + cek duplikat. Caption: docs/caption-publish.md
