# Batch 07A + 07B — Bedah Mendalam (2026-12-07)

Status: GEOMETRY/LIGHTING REVIEW, belum production-approved. Produksi HOLD.
Metode: baca statis seluruh source (`geometry.py`, `world.py`, `scene.py`,
`render.py`, `lighting.py`, `tools/build.py`, registry, laporan JSON) +
preview visual. Eksekusi paket ditahan pemeriksaan keamanan; angka paket
belum diverifikasi ulang Muse. Dokumen ini pelajaran teknik, bukan klaim render.

## 1. Arsitektur dua lapis (inti pelajaran)

07A = **geometri saja**: mesh segitiga bernama/tergrup + renderer depth.
07B = **cahaya di atas geometri yang sama**: source 07B menyalin 07A utuh
(geometry/render/scene identik; world.py hanya beda penamaan grup emissive
+ 3 lampu teras). Jadi peningkatan visual dilakukan dengan mengganti
*model pencahayaan*, bukan menggambar ulang dunia. Ini pola yang wajib
dipakai produksi sendiri: satu dunia, banyak state cahaya (pagi kosong
EP01 vs malam vs kota hidup EP12) tanpa aset baru.

Konvensi dunia: Y-up, satuan meter, warna vertex (tanpa tekstur/UV),
FOV vertikal tetap 48°, kamera posisi+target.

## 2. 07A geometri — cara membangunnya

### Primitif (`geometry.py`, 45 baris)
- `Mesh.groups`: dict nama grup → daftar segitiga (a,b,c,warna). Nama grup
  adalah identitas semantik (ID bangunan canon, `shelf_2`, `echo_pod_left`),
  dan grup inilah yang jadi node GLB. Pelajaran: **identitas dulu, bentuk
  kemudian** — grup memungkinkan ekspor/edit/registry tanpa kehilangan canon.
- `box(x,y,z,w,h,d)`: y = dasar (bukan pusat), x/z = pusat. Konvensi ini
  membuat semua builder berpikir "taruh di lantai y=0, tinggi h" — jauh lebih
  mudah daripada pusat. 6 quad = 12 segitiga, termasuk sisi bawah (boros
  tapi aman untuk kamera rendah/cutaway).
- `prism(pts,y,h)`: ekstrusi poligon XZ; `bevel` = prism 8 titik chamfer
  (sudut terpotong r ≤ 24% sisi) — trik murah membuat mobil/pod/rak tidak
  terlihat kotak tajam; `gable` atap pelana; `cylinder` prism n-gon;
  `sphere` lat-long 10×6 untuk tajuk pohon (3 bola beda hijau/offset =
  siluet organik murah).
- Tidak ada UV, tekstur, atau material selain warna per segitiga. Seluruh
  "detail" adalah geometri + variasi warna deterministik.

### Jendela fisik (`window()`)
Satu fungsi, 4 orientasi fasad (front/back/left/right) lewat transform
lokal (u,v,depth). Lima lapis box dengan kedalaman bertingkat:
frame (0.025) → kaca mundur (0.073) → mullion vertikal+horizontal (0.102)
→ sill menonjol di bawah (0.12, lebih lebar). Kedalaman berbeda inilah yang
membuat jendela terbaca 3D saat kamera bergerak (paralaks nyata), bukan
gambar tempel. Biaya: 5 box = 60 segitiga per jendela — penyebab utama
city 140.664 segitiga. Produksi sendiri: jendela jauh cukup frame+kaca
(24 segitiga) atau instancing; mullion/sill hanya untuk fasad dekat kamera.

### Bangunan (`building()`) dari registry
- Input murni data registry canon: x,z,w,d,h,warna,trim,ID (17 bangunan).
  Builder tidak tahu cerita; registry satu sumber koordinat.
- Badan bevel + plinth + cornice + parapet + unit atap: siluet berlapis
  mencegah "kotak polos". Bangunan tinggi: lantai tiap ±2,7 m, jendela
  4 sisi dengan lebar mengikuti w/n, kaca 3 warna bergilir (j+l)%3,
  band trim antar lantai. Bangunan rendah (toko): etalase besar, awning +
  tiang, papan nama trim, jendela kecil di atas.
- Scenery latar: 16 bangunan `scenery_*` seed tetap (Random(17)) di z=-78/-93
  — deterministik, tidak menimpa ID canon. Pelajaran: latar boleh prosedural
  asal seed dikunci dan namespace-nya terpisah dari canon.

### Kota, rumah, interior
- Kota: tanah, jalan utama + persimpangan, trotoar+curb, marka putus-putus
  (dilewati di persimpangan |z|>6), crosswalk, pohon+lampu berpasangan
  ritmis, 3 mobil parkir. Ritme berulang = kota terbaca; variasi warna
  kecil mencegah monoton.
- Rumah: badan 10,4×8,2×3,1 m, atap gable, pintu di x=2,65 (canon Batch05),
  teras+atap+tiang, jendela fisik. Rumah tetangga = fungsi sama, warna/grup
  beda. Satu fungsi parametrik untuk semua rumah.
- Interior = stage lokal terpisah (bukan traversal): `room()` lantai ubin
  dengan grout garis tipis, dinding belakang+kiri+kanan, plafon, baseboard;
  dinding depan sengaja tidak ada (cutaway untuk kamera). Kamar: tempat
  tidur berlapis (rangka/matras/duvet/bantal/headboard), meja+laptop+HP+buku,
  lemari, karpet, tirai. Supermarket: 4 rak × 4 tingkat × produk bevel
  dua sisi warna bergilir (sumber 12.584 segitiga), checkout, cooler
  berjendela, lampu plafon. Lab: 4 bench+monitor, 2 pod ECHO bevel berlapis
  + strip cyan, panel dinding.
- Pelajaran komposisi interior: furnitur berlapis horizontal (dasar→isi→atas)
  dan properti kecil di permukaan (buku, HP, laptop) membuat skala manusia
  terbaca; ruangan kosong terasa seperti diorama.

### Renderer CPU (`render.py`)
- Basis kamera dari eye/target (forward/right/up), transform semua segitiga
  ke ruang kamera, clipping near-plane per segitiga (Sutherland, poligon
  maks 4 titik → fan), proyeksi perspektif focal dari FOV 48°.
- Raster barycentric per pixel dengan **reciprocal depth (1/z)**: interpolasi
  1/z benar secara perspektif; pixel menang bila 1/z lebih besar. Ini
  menyelesaikan akar salah oklusi painter sorting Batch05–07: urutan gambar
  tidak lagi penting (tes paket: dua urutan segitiga, hasil sama).
- Shading 07A sengaja primitif: normal dibalik menghadap kamera (abs-facing,
  tidak ada backface culling), diffuse 0,65+0,35·max(0,n·l), fog eksponensial
  jarak. Semua permukaan terlihat dari dua sisi — aman untuk cutaway,
  tapi boros dan tidak ada bayangan.
- Sprite karakter: PNG alpha, skala dari tinggi dunia/focal/jarak, uji depth
  hanya di satu bidang anchor (seluruh sprite satu kedalaman). Kelemahan:
  karakter tidak bisa sebagian tertutup objek di kedalaman berbeda, dan
  tidak menerima cahaya scene (07B menambal sebagian).
- GLB: ekspor per grup, vertex non-indexed (vertex diduplikasi per segitiga
  → city 12,3 MB), vertex color, normal, material double-sided rough 0,92
  nonmetallic. Reimport count cocok menurut laporan. Produksi sendiri:
  index geometry + merge grup statis untuk memangkas ukuran jauh.

### Kamera (`scene.py`)
6 shot × 2 detik, data (scene, label, eyeA→eyeB, targetA→targetB),
interpolasi smoothstep u²(3-2u) — mulai/berhenti lembut tanpa overshoot.
Gerakan kecil dan bertujuan (aerial reveal, street dolly, masuk kamar).
07C nanti memperdalam; fondasinya: shot = data, bukan kode per shot.

## 3. 07B pencahayaan — cara membangunnya

### Penamaan emissive = jembatan geometri→cahaya
Satu-satunya perubahan world.py: kaca dan fixture diberi nama grup
`glass:<grup>:<x>:<y>:<z>:<sisi>` dan `emit:<jenis>:...`
(street/head/tail/porch/ceiling/screen/pod/panel). Dari nama itu
`mesh_data()` menurunkan tag material 1–8 dan daftar lampu lokal
(posisi = centroid grup, arah, radius, power, warna, cone cutoff, jenis).
Pelajaran besar: **lampu lahir dari geometri yang terlihat** — pool cahaya
selalu menempel pada fixture-nya, tidak ada lampu melayang/overlay layar.
Registry cahaya diekspor JSON (city 20 lampu, residential 5, bedroom 1,
supermarket 4, lab 8) untuk porting ke runtime produksi.

- Jendela menyala dipilih deterministik: hash SHA-256 nama grup %100 < 68
  → 68% pane menyala malam (city 1.516 menyala vs 635 mati). Deterministik
  antar render, terlihat acak, tanpa menyimpan daftar. Catatan naratif:
  untuk kota kosong EP01–03 jendela menyala sebanyak ini salah cerita —
  produksi perlu state terpisah (snapshot beku: sedikit/tidak ada jendela
  hidup; EP12 kota hidup: banyak). `power=0` hanya mematikan fixture
  jalan/kendaraan, BUKAN jendela — jebakan yang harus diingat.
- Rumah: kaca selalu tag menyala; jendela kamar tag khusus aperture (3);
  cooler supermarket ikut terhitung glass (5 grup) — detail yang mudah
  terlewat saat porting.

### G-buffer dari rasterizer yang sama
Tiga pass raster (albedo, normal terkuantisasi 8-bit, tag) masing-masing
dengan z-buffer sendiri menghasilkan per pixel: albedo, depth, jarak,
posisi dunia (ray kamera × jarak), normal, tag, AO. Karena geometri dan
kamera statis per shot, G-buffer + lampu lokal + haze dihitung **sekali**,
lalu `frame(day,warm,power,pulse)` hanya mengomposit — animasi cahaya
13 detik murah. Konsekuensi jujur: kamera 07B diam di titik tengah shot;
kamera bergerak (07C) berarti G-buffer dihitung ulang per frame — di CPU
mahal, di GPU (Three.js/WebGL) wajar. Ini alasan teknis terkuat untuk
porting ke GPU, bukan sekadar "lebih bagus".

### Matahari + shadow map sungguhan
Arah matahari tetap SUN≈(-0,59,0,72,0,38). Shadow map ortografis 1024²
diraster dari geometri (bukan bayangan lukisan), sampling 7 tap + blur
Gaussian, bias bergantung sudut normal-matahari (0,095+0,11(1-n·l)) untuk
melawan acne. Hanya eksterior (city/residential). Tes paket: 40.797 pixel
bayangan, delta jalan terang-vs-mati 15,6, jendela malam 13.402 pixel.
Interior matahari dilemahkan (direct ×0,10) dan diganti lampu plafon —
keputusan artistik yang benar untuk cutaway.

### Lampu lokal point/cone di permukaan dunia
Per lampu: vektor ke permukaan, cone angular falloff ((cos-cut)/(1-cut))^0,8,
jarak falloff (1-d/r)²/(0,65+(d/r)²), respons normal (0,85·n·l+0,15 —
lantai 0,15 agar permukaan membelakangi tetap dapat sedikit cahaya).
Parameter per jenis: street radius 10 power 3,1 hangat; headlight radius
15 power 3,2 cone sempit 0,91 mengarah ke depan-bawah; porch kecil;
ceiling dingin menyebar; screen cyan radius 2,7. **Tidak shadow-mapped**:
cahaya bisa bocor menembus objek — batas yang dinyatakan paket sendiri.
Produksi: batasi radius/cone, atau shadow map per lampu penting saja.

### Atmosfer
- Haze berkas: sampel 5 titik sepanjang ray pandang di sekitar titik
  terdekat ke lampu street/head, berhenti di permukaan opak — scattering
  semu yang membuat kerucut lampu terbaca di udara malam.
- Shaft jendela kamar analitik: aperture persegi di bidang jendela
  diproyeksikan sepanjang vektor matahari ke permukaan + scatter sepanjang
  ray; jujur disebut emulasi karena kaca kamar solid dekoratif.
- AO screen-space: bandingkan depth 8 tetangga offset; gelapkan celah
  dekat permukaan lain (maks 25%) + blur. Murah, tapi `np.roll` membungkus
  tepi layar (artefak tepi) dan bukan GI.
- Fog kedalaman, langit gradien, bloom selektif (threshold 0,72 + emissive,
  blur dua skala), roll-off highlight lunak di atas 0,8, vignette 12%.
  Semua kontrol artistik RGB, bukan fotometri terkalibrasi.

### Parameter frame = bahasa penyutradaraan cahaya
`day` 0–1 (ambient/sky/fog/direct/jendela berinterpolasi), `warm`
(senja: matahari+langit oranye), `power` (fixture lokal), `pulse`
(sistem ECHO bernapas). Rencana shot paket membuktikan kosakatanya:
kota day→night dengan warm memuncak di tengah (sin πu), headlight naik,
blue hour rumah, matahari kamar menguat, fluorescent market, pulse lab.
Untuk produksi: parameter ini dipetakan dari beat cerita per shot
(mis. EP05 jam 03:17 → power flicker; EP11 klimaks → pulse + power turun),
bukan animasi dekoratif.

### Karakter di dalam cahaya
Sprite diberi tint level mengikuti day dan contact shadow elips di lantai
dunia (gaussian di sekitar anchor, hanya pixel lantai y≈0) — karakter
"menapak", tidak melayang. Batas: sprite tidak menerima lampu lokal/shadow
map, arah cahaya wajah tidak berubah; rig Batch02 + lighting karakter
adalah pekerjaan integrasi, bukan sudah selesai.

## 4. Kritik visual preview (mata sendiri)
- Malam kota jauh lebih sinematik: jendela hangat selektif, pool lampu
  jalan/headlight menempel di aspal, langit dalam. Ini lompatan terbesar.
- Pagi kota justru pucat berkabut (fog+ambient tinggi) — fasad kehilangan
  kontras; untuk EP01 pagi cerah-sunyi perlu fog lebih tipis/ambient turun.
- Foreground jalan bawah frame besar dan kosong gelap di shot aerial —
  komposisi 07C harus mengisi/menggeser, bukan cahaya yang salah.
- Kamar: shaft matahari + jendela terang bekerja, tapi Adam tetap datar
  terang dibanding ruangan — tint belum cukup menyatukan.
- Lab: layar cyan + pulse bagus; lampu plafon meledak jadi segitiga putih
  besar di tepi atas frame (bloom+emissive plafon dekat kamera) — perlu
  cap emissive plafon / komposisi kamera.
- Mobil masih boxy bevel; headlight menyelamatkan keterbacaan malam.
- Jendela menyala 68% di kota yang ceritanya kosong: secara visual hidup,
  secara naratif harus dikendalikan state (lihat §3).

## 5. Cara pakai untuk produksi sendiri (bukan menyalin)
1. Tulis builder dunia sendiri di TypeScript (Three.js di dalam Remotion
   atau adapter setara) dengan konvensi yang sama: registry canon →
   primitif tergrup semantik → nama `glass:`/`emit:` → registry lampu.
   Jangan impor GLB 07A apa adanya sebagai aset final (non-indexed,
   tanpa grup emissive baru); regenerasi dari builder agar grup lampu ada.
2. LOD jendela: dekat = frame+kaca+mullion+sill; jauh = frame+kaca;
   sangat jauh = pane emissive saja. Target city jauh di bawah 140k segitiga.
3. State cahaya per episode/shot sebagai data {day,warm,power,pulse,
   windowLitRatio} di shot list; windowLitRatio menggantikan hash 68%
   tetap (kosong≈0–0,1, hidup≈0,6). Hash deterministik tetap dipakai
   untuk memilih pane mana, rasio yang berubah.
4. Shadow map matahari untuk eksterior; lampu lokal tanpa shadow dengan
   radius/cone disiplin; satu-dua lampu hero (headlight mobil kosong EP01,
   pod ECHO) boleh shadow bila bocor terlihat.
5. Karakter rig Batch02 sebagai billboard ber-depth per bagian atau mesh;
   minimal tint scene + contact shadow + rim dari arah lampu dominan.
6. Verifikasi di runtime produksi aktual 1080×1920 (bukan preview CPU
   360×640): frame time, bloom, teks HUD 07D di atas cahaya malam.
7. Tetap HOLD: integrasi menunggu 07C/07D + benchmark akhir disetujui CEO.

## 6. Batas yang tidak boleh diklaim
Bukan Remotion/WebGL/Three.js teruji; bukan path tracing/GI/refleksi;
lampu lokal bocor; AO aproksimasi tepi; kamera 07B diam; karakter sprite
statis; interior stage lokal belum traversable; cermin EP04 belum ada;
angka paket belum diverifikasi eksekusi Muse.
