# Metode Animasi AEYDAM

Cara Adam/AEYDAM membuat animasi pendek vertikal (serial cerita dan
"What If") dengan kode: karakter tetap, dunia mesh 2.5D/3D, kamera
sinematik, dan render Remotion asli — bukan slideshow, bukan gambar AI
yang digeser-geser.

## Prinsip

1. **Quality First, Production Second.** Satu hasil sangat bagus lebih
   berharga daripada sepuluh hasil yang terus direvisi. Kecepatan
   produksi bukan prioritas; kode satu paket boleh dikerjakan lama asal
   hasilnya naik kelas.
2. **Bukti visual mengalahkan skor internal.** Skor QC yang naik di atas
   kertas tidak ada artinya kalau frame aslinya terlihat turun kualitas.
   Pelajaran mahal (Desember 2026): sebelas episode lulus skor internal
   89→99, tetapi penilaian visual jujur hanya 49–68 — karakter membesar
   tidak konsisten antar shot. Sejak itu QC wajib mengukur frame aktual.
3. **Identity gate.** Karakter utama harus lolos cek berdampingan
   (side-by-side) melawan master sebelum render penuh: siluet rambut dan
   belah tengah dicek pertama, lalu wajah, kostum, badge. Varian karakter
   dari paket eksternal tidak otomatis dianggap karakter asli.
4. **Skala karakter terkunci tinggi dunia.** Tinggi karakter adalah
   fakta dunia (mis. Adam 1,70 m), bukan pilihan bebas per shot.
   Framing berubah lewat kamera, bukan dengan membesarkan aktor.
   Wide 18–24% tinggi frame, medium 28–38%, close-up hanya via kamera.
   Dilarang pola "yang bicara dibesarkan 1,5–2×" (speaker-scale) dan
   dilarang menggambar aktor di lapisan canvas screen-space dengan
   tinggi bebas di atas background.
5. **Render truth.** Klaim "render Remotion" hanya boleh kalau benar
   dirender Remotion native 1080×1920 30 fps. Python/Pillow/FFmpeg
   untuk aset, encoding, dan QC — bukan pengganti render animasi.
6. **Referensi adalah standar teknik, bukan untuk disalin.** Pelajari
   alasan teknik dan cara menulis kodenya, lalu tulis ulang sebagai
   kode sendiri. Karakter, desain, dan cerita kreator lain tidak ditiru.

## Pipeline end-to-end

```
Ide / riset tren
  → Naskah (hook 1–3 detik, satu informasi per beat, cliffhanger)
  → Voice-over ElevenLabs (satu suara konsisten per karakter)
  → Storyboard / shot list (fungsi naratif tiap shot)
  → Scene: environment mesh + karakter billboard berig di titik tanah dunia
  → Kamera XYZ posisi+target, FOV tetap, gerak Bezier
  → HUD/subtitle rata tengah, kata aktif ter-highlight
  → SFX earshot + musik adaptif + foley (stem terpisah, ducking)
  → Render Remotion native 1080×1920 30 fps, chunk resumable
  → QC frame aktual (semua frame, tabel tinggi karakter, audio)
  → Publikasi dengan label AI + cek duplikat
```

Detail per tahap ada di [`docs/`](docs/):

| Dokumen | Isi |
|---|---|
| [01-karakter-rig.md](docs/01-karakter-rig.md) | Master karakter, rig FK/IK, ekspresi, viseme, identity gate, kunci skala |
| [02-environment-lighting.md](docs/02-environment-lighting.md) | Dunia mesh, geometri semantik, lighting/atmosfer, contact shadow |
| [03-kamera-sinematik.md](docs/03-kamera-sinematik.md) | Shot sebagai data, kamera Bezier, rack focus, VFX berjangkar dunia |
| [04-hud-subtitle.md](docs/04-hud-subtitle.md) | HUD rata tengah, token slot kata, alignment subtitle |
| [05-audio-vo-sfx.md](docs/05-audio-vo-sfx.md) | VO ElevenLabs, SFX earshot, musik adaptif, mixing/LUFS |
| [06-render.md](docs/06-render.md) | Render chunk resumable, GitHub Actions, Kaggle CPU |
| [07-qc-checklist.md](docs/07-qc-checklist.md) | Checklist QC jujur: frame aktual, tinggi karakter, anti-tempelan |

## Isi repo

- `docs/` — metode detail per tahap (tulisan sendiri, diringkas dari
  praktik produksi nyata).
- `skills/` — skill/playbook yang dipakai sehari-hari: standar serial,
  karakter, benchmark sinematik, engine animasi, SFX, motion graphics,
  gerbang kebenaran render, render resumable, dan skill Remotion.
  Referensi path lokal, akun, dan kredensial sudah dibersihkan;
  voice ID diganti placeholder.
- `examples/whatif-ep03/` — contoh engine nyata dari episode
  "Bagaimana jika hujan lebat turun 3 hari tanpa berhenti di kotamu?"
  yang lulus QC visual tertinggi kami: raster mesh, rig karakter,
  HUD, tools geometri/audio, dan workflow render GitHub Actions.
  Tanpa `node_modules`, tanpa aset audio/set biner besar (dibangkitkan
  ulang oleh tools), tanpa file pribadi.

## Mulai dari contoh

```bash
cd examples/whatif-ep03
npm install
npm test
npm run typecheck
npm run still   # satu frame dulu, nilai visualnya
npm run render  # render penuh setelah still disetujui
```

Butuh Node 22+. Voice-over dan SFX dibangkitkan terpisah (lihat
[docs/05-audio-vo-sfx.md](docs/05-audio-vo-sfx.md)); API key tidak
pernah disimpan di repo.

## Lisensi

MIT — lihat [LICENSE](LICENSE). Skill Remotion di `skills/remotion-*`
mengikuti lisensi Remotion masing-masing; periksa sebelum pemakaian
komersial.
