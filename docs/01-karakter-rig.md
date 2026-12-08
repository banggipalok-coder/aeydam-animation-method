# Karakter & Rig

## Master karakter

- Satu master SVG berlayer per karakter: turnaround 4 sudut (depan,
  samping, belakang, 3/4) dengan pivot yang sama, ekspresi depan,
  gestur tangan, dan viseme mulut. Sudut lain dibangun sebagai
  konstruksi sendiri — bukan flip/skala dari tampak depan.
- Identitas terkunci: siluet rambut, belah tengah, wajah, kostum,
  badge nama, emblem. Tidak diubah sepihak; varian dari paket
  eksternal bukan otomatis karakter asli.
- Karakter pendukung harus jelas berbeda dari karakter utama (rambut,
  kostum, proporsi) agar tidak terbaca sebagai klon.

## Identity gate (wajib sebelum render penuh)

1. Render still karakter berdampingan dengan master.
2. Cek berurutan: siluet rambut/belah tengah → wajah → kostum/badge →
   proporsi kepala-badan.
3. Gagal = perbaiki aset/rig, jangan render penuh. Persetujuan
   "anggap saja orang lain" untuk satu episode tidak menjadi standar
   identitas baru.

## Kunci skala — pelajaran downgrade

Kegagalan terbesar kami: aktor digambar di lapisan canvas 2D
screen-space dengan tinggi bebas per shot (470–1040 px) di atas
background mesh. Hasilnya pola "speaker-scale": yang bicara
dibesarkan 1,5–2×, lawan bicara menyusut, background diam. Di frame
yang sama dua karakter bisa 42% vs 24% tinggi frame lalu terbalik di
shot berikutnya; wajah meregang saat besar, badge hilang saat kecil,
dan tanpa contact shadow karakter terlihat melayang/tempelan.

Aturan pengganti:

- Tinggi karakter adalah fakta dunia (Adam 1,70 m; pendukung
  1,60–1,78 m) dan dikunci di registry.
- Ukuran di layar hanya berubah karena jarak kamera. Framing:
  wide 18–24% tinggi frame, medium 28–38%, close-up hanya via kamera
  mendekat — tidak pernah dengan memperbesar sprite.
- Karakter billboard berdiri di titik tanah dunia dengan contact
  shadow elips; oklusi mengikuti kedalaman scene.
- QC wajib menyertakan tabel tinggi karakter (% tinggi frame) per
  shot dari frame MP4 aktual. Selisih antar shot sejenis > beberapa
  poin = gagal, perbaiki staging sebelum render ulang.

## Rig & akting

- Rig FK tangan + IK kaki: kaki menapak diam di ruang dunia saat
  berjalan (stance tidak meluncur), ayun/lift/pitch langkah authored.
- Pose-to-pose per frasa: anticipation → aksi → settle, eye-lead
  (mata mendahului kepala/badan), weight shift, follow-through,
  secondary motion rambut/kostum dengan lag teredam.
- Sine hanya untuk gerak periodik (napas, ayunan) — tidak menggerakkan
  hampir seluruh aktivitas karakter.
- Pembicara/pendengar bergantian: hanya pembicara yang lip-sync;
  pendengar bereaksi (gaze, kedip, postur) tanpa lip-sync palsu.
- Objek di tangan sejak frame pertama (anti-teleport), attachment FK
  mengikuti rotasi tangan; perpindahan objek direncanakan kontaknya.
- Transisi pose besar (mis. bangun dari tempat tidur) kontinu satu
  view: recline → duduk tepi → tangan menumpu → kaki menapak →
  transfer berat → ekstensi lutut → settle. Tanpa swap pose/clipping.
- Tes matematika rig (error IK, drift stance) membuktikan konsistensi,
  bukan kealamian artistik. Kealamian dinilai dari frame aktual.
