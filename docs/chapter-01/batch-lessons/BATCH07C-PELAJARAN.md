# Batch 07C — Cinematic Camera & Visual Effects (bedah mendalam, 2026-12-07)

Status: CAMERA/VFX REVIEW, produksi HOLD. Paket diekstrak ke
`batch07c/` (43 file, 0 symlink). Seluruh source dibaca baris demi baris
(camera/cinematic/vfx/lighting/render/scene/geometry/world/build/preview,
README, test-results, camera-frames). Kode paket TIDAK dieksekusi Muse;
angka di bawah dari laporan paket, belum verifikasi render ulang Muse.
Subprocess hanya ffmpeg/ffprobe di tools/build.py; tidak ada jaringan/eval.

## Isi paket
Benchmark CPU 10 detik 30fps 288x512 silent, 4 shot di atas geometri 07A +
lighting 07B: crane reveal kota malam 2,5d, street dolly 2d, rack focus
kamar 2,5d, lab reveal+spotlight 3d. Bukan Remotion/Three.js/WebGL,
bukan episode, karakter/mobil statis, tanpa subtitle (07D).

## Kamera sebagai data penyutradaraan (src/camera.py)
- `Shot` frozen dataclass: name, label, seconds, eye (3 titik kontrol),
  target (3 titik), focus (2 titik dunia), day/warm/power (state cahaya
  07B), aperture, effect, handheld. Satu record = seluruh keputusan shot:
  gerak + cahaya + fokus + efek. Ini skema shot produksi yang benar.
- Jalur eye dan target masing-masing quadratic Bezier ruang dunia
  (start, midpoint lengkung, end) — bukan zoom gambar. Midpoint tidak
  dilewati kamera, hanya menarik lengkung; crane naik+mundur sambil
  target naik pelan = reveal berparalaks nyata.
- Easing quintic smootherstep x^3(10-15x+6x^2): kecepatan DAN akselerasi
  nol di kedua ujung, lebih halus dari smoothstep kubik 07A. Catatan:
  u=ease(t) lalu bezier(u) = easing ganda pada parameter jalur; profil
  kecepatan gabungan, bukan arc-length konstan. Tes membuktikan speed
  ujung <5% speed maksimum.
- Fokus terpisah dari target: dua titik dunia (jendela -> Adam), interpolasi
  v=ease((t-0.24)/0.53) sehingga rack mulai 24%, selesai 77%, tahan di
  awal/akhir untuk membaca beat. Jarak fokus = proyeksi titik ke sumbu
  forward kamera (mat[:,2]), bukan jarak Euclidean — bidang fokus tegak
  lurus sumbu pandang, benar secara optik.
- Handheld hanya lab, amplitudo 0,009 m, envelope sin(pi t)^2 (nol di
  ujung), sinus deterministik frekuensi 13/19, tanpa noise acak per frame.
  Micro-drift terkendali, bukan goyang.
- FOV vertikal tetap 48 derajat di semua shot; project() focal =
  h/2/tan(24 derajat), clamp z 0,09. follow_target hanya helper offset
  murni, dites sintetis, belum tracking aktor bergerak.

## Integrasi per frame (src/cinematic.py)
Urutan efek disengaja: lighting 07B -> dust -> motion blur -> depth of
field -> spotlight -> transition fade. Dust sebelum blur/DOF agar ikut
kabur; spotlight sesudah DOF agar ring editorial tetap tajam; fade paling
akhir. Pulse lab 0,8+0,16 sin^2 menghidupkan layar.
Konsekuensi biaya: LightingShot baru tiap frame = G-buffer dihitung ulang
tiap frame (optimasi statis 07B hilang begitu kamera bergerak); mesh_data
dan shadowmap sekali per shot. Ini alasan teknis terkuat porting GPU.

## Optimasi lighting (src/lighting.py)
- Satu pass face-ID 24-bit (ID segitiga diencode RGB, depth-tested)
  menggantikan 3 pass albedo/normal/tag 07B; decode via lookup indeks.
- visual_depth mencatat kedalaman billboard karakter (alpha>0,5) di atas
  depth geometri, sehingga DOF/motion blur/spotlight memperlakukan
  karakter sebagai permukaan. Batas lama tetap: satu bidang depth,
  karakter tak bisa tertutup sebagian.

## VFX (src/vfx.py)
- Depth of field: CoC dari selisih inverse-depth |inv - 1/focus| *
  aperture * w * 0,22, cap 6px. Aperture per shot: kota 0,03 (hampir
  nol), dolly 0,08, rack 1,15, lab 0,65. Anti-bleed: 8 band inverse-depth,
  blur ternormalisasi per band (blur(src*mask)/blur(mask)), dua radius
  Gaussian 2,2/5,0 diblend kontinu menurut CoC, fallback piksel asli bila
  bobot band rendah. Bukan bokeh fisik; band kasar bisa halo di tepi.
  Jebakan skala: cap 6px tetap di 1080 akan relatif jauh lebih lemah
  daripada di 288 — cap dan radius wajib diskalakan resolusi.
- Motion blur kamera: titik dunia direkonstruksi dari depth+ray, lalu
  direproyeksi ke kamera subframe t +/-0,1625 dan +/-0,325 frame
  (shutter 0,65), gather sample remap, penolakan ghost via toleransi
  depth |other-inv| < 0,014+0,14inv, displacement clamp 9px, peak
  dilaporkan per frame (maks paket 3,88px di dolly). Hanya gerak kamera;
  tanpa gerak objek dan tanpa rekonstruksi disoklusi.
- Dust: 34 mote seed tetap (RNG dibuat ulang tiap frame = posisi dasar
  sama), drift sinus kecil sepanjang garis shaft matahari jendela,
  depth-test terhadap visual_depth, layer aditif diblur. Partikel
  berjangkar dunia, bukan overlay layar.
- Spotlight: anchor dunia monitor lab, cek visibilitas depth sebelum
  menggambar, radius focal*0,65/z di-clamp 0,10-0,18 lebar layar, luar
  lingkaran digelapkan 28% smooth, ring Gaussian cyan. Muncul
  ease((t-0.55)/0.30). Overlay editorial penunjuk bukti, bukan lampu
  fisik — pola house/sun benchmark: spotlight mengikuti koordinat objek.
- Transition: dip-to-black 7 frame selektif (shot2 out, shot3 in, shot4
  out), tanpa sample kecepatan lintas shot.

## Tes paket (tools/build.py, test-results.json)
Deterministik frame sama persis, world travel >0,2 (crane 10,02 m,
dolly 7,37 m, rack 1,15 m, lab 1,97 m), fokus di depan kamera, speed
ujung <5% maksimum, delta efek on/off, highlight lab terlihat, rack
focus berubah >1 m (7,20 -> 4,16), unit test DOF dua permukaan,
follow_target PASS, 300 frame metadata kamera, video 288x512 30fps 10d.
camera-frames.json = pose/fokus/blur/highlight tiap frame, pola audit
yang wajib ditiru produksi.

## Kritik visual saya (contact sheet)
Crane/dolly malam kuat, tapi jendela menyala 68% warisan 07B tetap salah
naratif untuk kota kosong dan foreground jalan gelap kosong besar.
Rack focus bekerja (jendela tajam -> Adam tajam) namun Adam sprite datar
dan kamar pucat. Lab: ring spotlight jelas, plafon bloom segitiga putih
meledak, karakter kecil. Preview 288x512 belum bukti kualitas 1080x1920.

## Cara pakai produksi sendiri
1. Skema shot TypeScript: eyePath/targetPath Bezier, focusTrack berjangkar
   entitas (bukan koordinat mentah) dengan jendela waktu rack, aperture,
   state cahaya {day,warm,power,pulse,windowLitRatio}, cue efek.
2. Quintic easing + Bezier, tapi uji profil kecepatan; pertimbangkan
   parameterisasi arc-length bila gerak terasa menahan di tengah.
3. DOF/motion blur di GPU shader dari depth+velocity buffer (termasuk
   gerak objek), CoC diskalakan resolusi, verifikasi 1080x1920 aktual.
4. Dust partikel depth-tested; spotlight anchor dunia untuk insert bukti;
   handheld noise seeded amplitudo milimeter.
5. Metadata kamera per frame + tes deterministik/kecepatan/fokus seperti
   paket, sebelum klaim sinematik apa pun.

Menunggu 07D HUD/typography lalu Batch 08 integrasi + validasi engine
target nyata. Produksi HOLD.
