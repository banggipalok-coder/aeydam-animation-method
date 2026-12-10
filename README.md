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

Repo ini berisi skill dan karya **Adam/AEYDAM sendiri**, ditambah —
atas izin Adam — skill pihak ketiga **Remotion** (dokumentasi resmi)
dan **Earshot** (tool SFX) yang memang dipakai dalam pipeline AEYDAM.
Skill pihak ketiga lain (mis. motion graphics Nalarka) **tidak**
disertakan — bila disebut, hanya sebagai referensi eksternal.

### Skill Adam (`skills/`, 18 skill)

| Skill | Fungsi |
|---|---|
| aeydam-universe | Standar serial AEYDAM Universe |
| aeydam-character-adam | Karakter Adam + identity gate |
| aeydam-cinematic-benchmark | Standar benchmark sinematik |
| aeydam-animation-engine | Engine animasi AEYDAM |
| animation_render_truth_gate | Gerbang kebenaran render |
| resumable_long_renders | Render panjang resumable per frame/shot |
| blender-animation | Gerakan karakter blocky Blender |
| kacaurus-story | Analisis cerita episodik Adam (referensi saja) |
| papercut-build/explainer/hook/qa/script/setup/storyboard/strategy/voice | Pipeline papercut per tahap |
| stickman-world-short-v2 | Stickman 2D × dunia kartun 3D |

### Skill pihak ketiga yang disertakan atas izin Adam (`skills/`, 15 skill)

Atribusi dan lisensi asli masing-masing dipertahankan apa adanya di
foldernya; kepemilikan tetap pada pemilik aslinya, bukan Adam/AEYDAM.

| Skill | Asal | Fungsi |
|---|---|---|
| earshot-sfx | Earshot (Leonxlnx/earshot) | SFX text-to-WAV CPU-only, katalog 922 desain |
| remotion-best-practices | Dokumentasi resmi Remotion | Router semua skill Remotion |
| remotion-captions | Dokumentasi resmi Remotion | Transkripsi, tampil, dan animasi caption |
| remotion-create | Dokumentasi resmi Remotion | Membuat video Remotion baru |
| remotion-docs | Dokumentasi resmi Remotion | Mencari dokumentasi Remotion |
| remotion-elements | Dokumentasi resmi Remotion | Install Elements/komponen siap pakai |
| remotion-interactivity | Dokumentasi resmi Remotion | Markup yang bisa diedit di Studio |
| remotion-license | Dokumentasi resmi Remotion | Info lisensi Remotion |
| remotion-maps | Dokumentasi resmi Remotion | Animasi peta |
| remotion-markup | Dokumentasi resmi Remotion | Markup, animasi, dan efek |
| remotion-multimedia | Dokumentasi resmi Remotion | Mediabunny: durasi audio, dimensi video |
| remotion-render | Dokumentasi resmi Remotion | Export video/still/timeline |
| remotion-saas | Dokumentasi resmi Remotion | Membangun app dengan Remotion |
| remotion-studio | Dokumentasi resmi Remotion | Preview di Remotion Studio |
| remotion-upgrade | Dokumentasi resmi Remotion | Upgrade Remotion dan paket terkait |

Total `skills/`: **33 skill** (18 Adam + 15 pihak ketiga di atas).

### Semua part yang sudah dibuat

- **What If EP01–EP05** — [docs/what-if-ep01-ep05.md](docs/what-if-ep01-ep05.md),
  kode di `examples/whatif-ep01/` … `examples/whatif-ep05-v12/`,
  contact sheet final tiap episode di `docs/what-if/sheets/`
  (tersemat di dokumen What If).
- **AEYDAM Universe Chapter 01 EP01–EP12 + Batch 01–08/SDK** —
  [docs/chapter-01/README.md](docs/chapter-01/README.md),
  kode di `examples/universe-ch01/`.
- **Karhutla Part 1–2, papercut EP01–EP02, Blender EP01–EP02,
  stickman, clip Rine** — [docs/seri-lain/README.md](docs/seri-lain/README.md).

Tanpa `node_modules`, tanpa MP4/frame render, tanpa aset audio biner
besar, tanpa file pribadi/kredensial.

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

Karya Adam/AEYDAM: MIT — lihat [LICENSE](LICENSE). Skill pihak ketiga
(Remotion, Earshot) mengikuti lisensi dan atribusi aslinya masing-masing.
