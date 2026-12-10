# AEYDAM UNIVERSE — CH01 EP01 v3.3 Visual Upgrade

“Pagi yang Terlalu Sunyi” • 75 detik / 2250 frame / 30 fps / 1080×1920.
Status: **HOLD — belum publikasi, belum lanjut EP02.** Menunggu review CEO dan
persetujuan voice. Voice registry masih pending approval; jangan ganti Voice ID
atau membeli paket tanpa persetujuan CEO.

v3.3 adalah pengembangan visual besar dari paket ChatGPT EP01 v3.2. Canon,
18 shot, boundary, dialog, audio, subtitle, viseme, dan actor path dipertahankan.
Yang diubah adalah geometry, renderer/lighting/atmosphere, kamera/komposisi,
acting, dan HUD.

## Perubahan visual utama

### Kendaraan
- Body sedan loft 10-station dengan greenhouse, pilar A/B/C, roof rail, sunroof,
  kaca samping terpisah, chrome beltline, door seam/handle, mirror ber-stalk,
  wheel arch, ban/rim/brake disc/spoke/hub, grille, headlamp/DRL/projector,
  fog lamp, tail lamp, bumper, diffuser, exhaust, dan plat.
- Interior utuh: steering wheel terhubung steering column/shroud ke dashboard,
  cluster cowl + dial prosedural, dashboard loft berlapis, center stack/screen,
  vent, glovebox, console, shifter proporsional, cupholder, handbrake, pedal,
  kursi sculpted dengan cushion waterfall/bolster/headrest posts, rear bench,
  door panel, seatbelt, roof/headliner utuh, sun visor, dome light,
  rear-view mirror, dan aperture driver terbuka untuk kamera cliffhanger.
- Kaca tidak lagi panel segitiga raksasa; defroster halus, windshield/kaca
  samping bergradasi pagi dengan skyline berkabut dan streak refleksi.

### Kota Arunika
- Neighborhood naik dari 50.104 menjadi 112.178 segitiga; kabin mobil dari
  2.424 menjadi 10.928 segitiga.
- Rumah bervariasi: siding, corner board, shutter, flower box, dormer/bay/
  chimney, shingle, fascia/gutter/ridge, porch, AC, mailbox, path, hedge.
- Tower: fasad bervariasi, jendela inset/mullion/sill, balkon/railing, panel,
  signage, storefront/awning, parapet, water tank, pipa, antena, AC.
  Lit window dibuat jarang agar kota kosong pagi tetap masuk akal.
- Jalan: bus shelter, warung/kiosk, traffic light, hydrant, planter, bin,
  bollard, transformer, manhole, patch, marka, curb ramp, drain, pohon
  berlapis, dan lampu jalan. Foreground tidak lagi wash kosong.
- Shadow atlas neighborhood diregenerasi dari geometry v3.3
  (3072×3072, 112.178 segitiga) dengan rasterizer C yang setara algoritma
  `depth_atlas` di `tools/geometry/build.py`, karena numba tidak tersedia
  di environment Muse. `python tools/geometry/build.py` dengan numba tetap
  jalur regenerasi resmi; tanpa numba mesh tetap bisa dibangun dan shadow
  lama tidak ditimpa.

### Karakter dan acting
- Desain Adam dipertahankan. Composite actor kini bilinear premultiplied
  dengan pseudo-normal siluet, form shading, rim matahari anti-halo,
  bounce tanah/langit, AO bawah dagu/jas/kaki, tint per environment,
  haze jarak, beam interior, dan contact/cast shadow yang jelas.
- Acting pose-to-pose: eye-lead, head/torso counter-motion, weight shift,
  blink terjadwal, speech accent dari timing dialog, recoil/freeze,
  secondary hair/coat dari riwayat gerak, dan gust angin terjadwal.
  Sine hanya untuk gerak periodik halus, bukan penggerak seluruh tubuh.

### Lighting, atmosphere, material
- Shading per-pixel: sun wrap-diffuse, hemisphere, ground bounce, shadow
  PCF bilinear, contact AO, material glass/paint clearcoat/metal/road/
  emissive, window glow bervariasi, headlight spill/beam, cabin daylight
  patch, cluster/radio light, dome bounce.
- Wet road: puddle kecil irregular, damp streak, roughness variation,
  planar reflection streak halus yang dibatasi agar tidak jadi cermin.
- Layered fog berbasis depth/ketinggian, mist tanah depth-tested, dust/pollen,
  shaft jendela/kabin, bloom/halation hanya dari emissive/highlight sejati,
  highlight roll-off, split-tone pagi, edge AA, chromatic aberration sangat
  tipis, motion blur kamera ter-gate depth, dan DOF/rack focus halus
  anti-bleed. Pagi tetap pagi; tidak diubah jadi malam hujan.

### Kamera dan komposisi
- Eye/target Bezier per shot dengan speed ramp berbeda (crane, push, arc,
  track, anticipate, settle), micro-drift deterministik, parallax, dan
  composition anchor rule-of-thirds/safe area.
- Hook Adam lebih besar; wide kota tidak lagi sepertiga jalan kosong;
  reveal 09A Adam utuh dan terbaca dengan mobil masuk kanan;
  kabin 11A/11B three-quarter dari aperture driver sehingga muka kursi
  kosong, steering, dan dashboard terbaca dengan roof utuh.

### HUD/subtitle
- Header besar hanya hook 0–2,35 detik, lalu menyusut menjadi wordmark +
  pill metadata lokasi/waktu terpusat. Tidak lagi slab krem persisten.
- Subtitle Inter 50px, panel alpha ±35%, centre y=1588 di safe area,
  token slot stabil, emphasis pill emas hanya kata kunci aktif.
- Ending “BERSAMBUNG...” besar dan terbaca.

## Render ulang

Node 22+:

```bash
npm ci --ignore-scripts
npm test
node tools/test-revision.mjs
npm run typecheck
npm run render:preview-v3-3
npm run render:ep01-v3-3
```

Composition ID tetap `AEY-CH01-EP01-V3`, native 1080×1920. Preview adalah
frame 1880–2029 (5 detik, reaksi di mobil → masuk kabin). Bila mesin lambat
saat inisialisasi, tambahkan `--timeout=180000`. Concurrency 3 dipakai untuk
render Muse; turunkan ke 1–2 bila RAM terbatas. Jangan substitusi video
pre-render atau resolusi lebih rendah. Pillow/FFmpeg hanya untuk QC,
encoding, dan contact sheet — bukan render animasi.

Font: HUD memakai stack Inter dengan fallback sistem realistis; tidak
bergantung pada Lato. Tidak ada `node_modules`, API key, kredensial, atau
cache browser di paket ZIP.

## Batas jujur

- Ini gaya low-poly stylized cinematic, bukan fotorealisme/PBR/ray tracing.
- Adam tetap billboard SVG 2.5D dengan volume semu, bukan mesh/rig 3D;
  view depan/samping masih diskret.
- Glass opaque dengan refleksi/skyline prosedural; tidak ada transmisi/
  refraksi sejati. Refleksi jalan planar dan dibatasi; karakter tidak
  direfleksikan di jalan.
- Motion blur memakai vektor kamera global ter-gate depth, bukan per-objek.
  Bloom quarter-resolution.
- Voice pending approval; lip-sync/viseme dari timing yang ada, bukan
  forced phoneme alignment ElevenLabs.
- Skor QC dan bukti render ada di `QC-EP01-V3-3.md` pada paket deliverable.
  Jangan publikasi atau lanjut EP02 sebelum CEO approve.
