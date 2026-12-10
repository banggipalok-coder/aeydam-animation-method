# Batch 07A — Advanced Environment & Geometry v1.1 (2026-12-07)

Status: GEOMETRY REVIEW, belum production-approved. Produksi HOLD. Batch 08 tetap ditunda; 07B lighting, 07C camera/VFX, 07D HUD/typography menyusul.

## Pemeriksaan statis (eksekusi ditahan)
- ZIP 28 file, 0 symlink, diekstrak ke batch07a/. Paket ini Python + GLB, BUKAN Remotion: tidak ada package.json/src Remotion, jadi tidak ada typecheck/render Remotion yang bisa diklaim dari paket ini.
- Hasil baca README ditandai pemeriksaan keamanan sistem, sehingga instalasi dependensi dan menjalankan kode paket DITAHAN sampai CEO memberi izin eksplisit setelah pemberitahuan itu. Belum ada instalasi, uji, atau render ulang oleh Muse; angka di bawah dari file laporan paket + pemeriksaan statis Muse, bukan verifikasi eksekusi.
- Pemindaian source: tidak ada fetch/eval/kredensial/jaringan. Temuan: tools/build.py memakai subprocess hanya untuk encoder/probe video lokal; src/render.py membuka PNG karakter lokal. GLB terdeteksi glTF binary v2 dengan ukuran cocok mesh-report.json.

## Isi
- Lima builder mesh segitiga nyata: city, residential, bedroom, supermarket, lab (src/world.py) di atas primitif bernama src/geometry.py (box, prism chamfer/bevel, gable roof, cylinder, sphere; Y-up, meter, grup semantik per objek/bangunan).
- Registry Batch05–07 dipertahankan: 17 ID/footprint bangunan canon Arunika, dimensi rumah, pintu x=2.65, jalan z=10, snapshot 03:17. Bangunan latar tambahan = scenery, tidak menimpa ID canon. Interior adalah stage lokal terpisah; tidak diklaim traversal kontinu atau penggabungan geografis.
- Detail fisik, bukan tekstur datar: frame jendela + kaca + sill + mullion, awning + tiang, cornice/plinth/roof unit, trotoar/curb/crosswalk/marking, pohon/lampu jalan/mobil parkir, rak + produk berwarna, cooler, checkout, bench lab + monitor + pod ECHO, furnitur kamar.
- Renderer CPU src/render.py: clipping near-plane per segitiga, depth test per-pixel reciprocal-depth (menggantikan painter average-depth Batch05–07), diffuse sederhana + fog jarak, sprite karakter alpha-tested camera-facing dengan uji depth anchor. Bukan GPU/Three.js/Remotion.
- Scene src/scene.py: 6 shot × 2 detik = 360 frame 12 detik, kamera posisi+target easing smoothstep deterministik, FOV vertikal tetap 48°, billboard Adam (bedroom) dan Adam+Raka (lab) statis.
- GLB statis tergrup vertex-color + normal, material double-sided rough nonmetallic: city 140.664 segitiga/43 node/12,3MB, supermarket 12.584/15, residential 3.064/10, lab 1.136/15, bedroom 780/25. Laporan paket menyatakan reimport count cocok; belum diverifikasi visual di Blender/Three.js dan belum diverifikasi ulang Muse.
- Preview paket: MP4 432×768 30fps 12 detik silent + 6 still + contact sheet. Visual: kota jauh lebih terstruktur (fasad berjendela fisik, jalan/persimpangan terbaca), interior rak/lab berdimensi; rumah eksterior masih sederhana, karakter sprite statis kecil di lab.

## Pelajaran teknik
- Naik kelas dari SVG painter ke mesh segitiga + depth buffer per-pixel menyelesaikan akar salah oklusi Batch05–07; urutan gambar tidak lagi bergantung rata-rata kedalaman poligon.
- Geometri prosedural bernama/tergrup semantik = aset bisa diekspor GLB per grup dan diedit/diadaptasi (Three.js/Blender) tanpa kehilangan identitas bangunan canon; registry tetap satu sumber koordinat.
- Detail terbaca datang dari geometri kecil berulang yang murah (frame/sill/mullion/awning/curb/marking/produk) dengan variasi warna deterministik, bukan tekstur besar.
- Sprite karakter harus ikut depth test anchor agar tertutup/terlihat benar terhadap mesh; billboard statis belum rig Batch02.
- Kamera shot sebagai data posisi+target + easing smoothstep + FOV tetap konsisten dengan standar batch sebelumnya, kini di atas dunia mesh nyata.

## Kekurangan jujur
- Belum dieksekusi/diverifikasi Muse (instalasi/uji/render ditahan izin CEO pasca pemberitahuan keamanan); klaim deterministik/reimport masih dari laporan paket.
- Belum ada cast shadow/AO/emissive jendela/lampu jalan-kendaraan/bloom/volumetrik/grading (07B), kamera sinematik/VFX (07C), HUD/subtitle dinamis (07D).
- Karakter billboard statis, belum rig/akting Batch02–03; lalu lintas parkir, tanpa collision, pintu/cermin/terminal belum interaktif/reflektif; sebagian primitif open-bottom, anti-aliasing belum production-grade.
- Ruangan rumah/fasilitas lain Batch05/07 belum di-upgrade; interior stage lokal belum traversable.
