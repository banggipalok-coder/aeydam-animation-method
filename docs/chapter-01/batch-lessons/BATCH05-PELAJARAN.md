# Batch 05 — Residential Environment v1 (2026-12-06)

Status: ENVIRONMENT REVIEW, belum production-approved. Produksi HOLD, EP01/02 menunggu ACC CEO, tidak diupload.

## Isi
- Lima builder lingkungan `src/residential.mjs`: bedroom (LOC-001), living/kitchen/exterior (LOC-002), neighborhood (LOC-003), plus furnitur, pohon, mobil, geometri pintu.
- `src/renderer.mjs`: proyeksi perspektif CPU ke SVG, lensa vertikal tetap 48°, near-plane clipping, shading direksional per-face, 4 preset cahaya (morning/day/evening/night), depth-sorted polygons, sprite menghadap kamera.
- `src/scene.mjs`: benchmark 600 frame/20 detik, 5 shot (bedroom 0-119, living 120-239, kitchen 240-329 prop shot kosong, exterior 330-434, neighborhood 435-599). Interior cut, handoff teras-ke-kompleks posisi+target kamera sama persis.
- `environment-registry.json` + `assets/House_Floorplan.svg`: satu denah bersama, satuan meter stylized, +Z ke jalan, pintu depan/teras x=2.65, snapshot jam 03:17, episode canon 1/2/3/12.
- Audio ambience/musik sintetis orisinal, tanpa dialog. Preview.html scrubber offline.

## Pelajaran inti
- Satu denah/koordinat dunia untuk semua ruangan: anchor kamar [-2.65,0,1.5], ruang tamu [2.65,0,1.5], dapur [2.65,0,-2.525], entry [2.65,0,4.15], teras [2.65,0,5.05], jalan z=10. Pintu interior dan eksterior di posisi dunia yang sama.
- Cutaway interior hanya dinding belakang + satu sisi; eksterior builder terpisah di footprint sama, bukan rumah traversable.
- Kamera posisi+target diinterpolasi ease per shot, FOV tetap; perubahan skala dari gerak kamera nyata.
- Karakter billboard sprite di titik tanah dunia dengan contact shadow ellipse; skala/cahaya aproksimasi.
- Preset cahaya mengubah warna/shading, bukan simulasi siang-malam fisik.

## Kekurangan jujur
- Bukan mesh 3D/WebGL/PBR; painter sorting bisa salah oklusi poligon besar/tumpang tindih.
- Jendela eksterior vs interior belum audit kontinuitas final; belum jalan menembus pintu, bayangan/refleksi realistis, skyline kota, fisika, interaksi karakter-properti.
- Furnitur/rumah sekitar geometri sederhana prototipe, menunggu persetujuan visual CEO. Jam dinding stylized, cek keterbacaan 03:17 di skala episode.
- Batch 06 memperluas koordinat jalan/kontinuitas kota; Batch 08 integrasi final.

## Verifikasi
Ekstraksi selesai, 0 symlink. Instalasi/uji/typecheck/render Remotion BELUM dijalankan: hasil exec ekstraksi ditandai pemeriksaan keamanan sistem, sehingga menjalankan kode paket ditahan sampai CEO memberi izin eksplisit setelah pemberitahuan itu. Preview dan contact sheet bawaan paket diperiksa visual.
