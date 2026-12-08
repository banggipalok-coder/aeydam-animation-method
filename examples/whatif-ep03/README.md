# Contoh Engine — What If EP03 "Hujan Lebat 3 Hari"

Engine nyata dari episode What If dengan QC visual tertinggi kami
(97/100): kota mesh basah/banjir, hujan depth-tested + splash ring,
petir sinkron SFX guntur, panel data, HUD rata tengah, karakter
billboard berig dengan skala terkunci.

## Isi

- `src/index.tsx` — komposisi Remotion 1080×1920 30 fps.
- `src/engine/raster.mjs` — rasterizer mesh CPU (near-plane clip,
  depth per-pixel, lighting, fog).
- `src/engine/rig/` — rig karakter: motion, mouth/viseme, secondary
  motion, gesture renderer, aset ekspresi.
- `src/cinematic.mjs`, `src/visual.mjs`, `src/characters.mjs`,
  `src/lettering.mjs` — penyutradaraan shot, visual scene, cast, HUD.
- `tools/geometry/` — pembangkit geometri set (kota, kendaraan, cuaca).
- `tools/build_audio.py`, `tools/build_data.py` — bangun stem audio dan
  data timeline/cue.
- `tools/test.mjs` — tes deterministik/registry.
- `.github/workflows/` — render chunk paralel GitHub Actions + stills.
- `public/characters/` — SVG ekspresi/sudut karakter utama.
- `data/` — timeline dan audio cue episode.

## Yang sengaja tidak disertakan

- `node_modules/` — jalankan `npm install`.
- Aset audio final dan set biner besar (`public/audio`, `public/sets`)
  — dibangkitkan ulang oleh tools dan pipeline VO/SFX
  (lihat `../../docs/05-audio-vo-sfx.md`). Voice ID dan API key tidak
  pernah masuk repo; pakai placeholder/registry sendiri.
- File pribadi, kredensial, dan paket eksternal apa adanya.

## Jalankan

```bash
npm install
npm test
npm run typecheck
npm run still    # nilai satu frame dulu
npm run render   # render penuh setelah still lolos QC visual
```

Render final wajib Remotion native 1080×1920 30 fps; untuk render
panjang pakai chunk resumable atau workflow GitHub Actions
(lihat `../../docs/06-render.md`) dan QC frame aktual
(lihat `../../docs/07-qc-checklist.md`).
