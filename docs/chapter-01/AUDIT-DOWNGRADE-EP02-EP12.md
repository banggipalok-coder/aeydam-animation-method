# Audit Downgrade Visual AEYDAM Universe Chapter 01 EP02–EP12

Tanggal: 2026-12-08. Pemicu: Adam menilai contact sheet EP12 "nurun banget
kualitasnya, downgrade", lalu menegaskan "cek kembali banyak yang tidak
konsisten karakter jadi besar dan jelek". Skor internal lama (rantai
89→99) DITOLAK dan tidak dibela di audit ini. Jadwal rilis minggu depan
DITAHAN. Tidak ada publikasi/penghapusan/belanja dalam audit ini.
EP01 sudah terhapus dari 4 platform 2026-12-08 atas perintah Adam.

Metode: contact sheet + frame aktual MP4 tiap episode, dibandingkan EP01
v3.4 (QC87, standar minimum disetujui Adam: Adam medium 28–38% tinggi
frame, wide 18–24%, kepala ±38–42% tinggi badan, interior mesh ber-depth
dan shadow) dan What If EP03 (QC97, engine mesh kota, Adam 25–40%).
Persentase tinggi karakter = estimasi visual frame aktual (±3–5%).

## Skor visual jujur baru

| Ep | Judul | Skor lama | Skor jujur | Vonis |
|---|---|---:|---:|---|
| EP02 | Kota Tanpa Manusia | 89 | **64** | Rebuild parsial |
| EP03 | Pesan dari Diriku Sendiri | 90 | **68** | Rebuild parsial (terbaik) |
| EP04 | Aku Tidak Sendirian | 91 | **59** | Rebuild wajib |
| EP05 | Ada yang Tidak Beres | 92 | **57** | Rebuild wajib |
| EP06 | Laboratorium yang Terkunci | 93 | **64** | Rebuild wajib |
| EP07 | Rekaman Pukul 03.17 | 94 | **57** | Rebuild wajib |
| EP08 | Ruangan Rahasia | 95 | **51** | Rebuild total visual |
| EP09 | Dunia yang Palsu | 96 | **49** | Rebuild total visual |
| EP10 | Rahasia Raka | 97 | **64** | Rebuild staging |
| EP11 | Pilihan Terakhir | 98 | **62** | Rebuild staging |
| EP12 | Selamat Datang Kembali | 99 | **57** | Rebuild staging+interior+crowd |

Tidak ada satu pun episode mencapai standar minimum EP01 v3.4 (87).
Kualitas TIDAK naik; ia turun sejak EP02 dan terburuk di EP08–EP09,
sementara skor internal justru naik — QC lama mengukur kelengkapan elemen,
bukan kualitas shot utuh.

## Temuan inti: karakter tidak konsisten (keluhan utama Adam — terbukti)

Pola sistematis "speaker-scale": karakter yang bicara/di-foreground-kan
diskalakan 1,5–2×, karakter lain menyusut, background tidak berubah.
Bukan camera push-in. Contoh terburuk per episode:

- EP02: Adam 7–10% (wide) meloncat ke 45–48% (zebra close); kepala jadi
  helm hitam raksasa, kaki di tepi slab zebra.
- EP03: 12% siluet s/d 35–40%; episode didominasi insert telepon UI.
- EP04: Adam mencapai ±72% frame di kasir (shot terburuk chapter);
  kepala belakang over-shoulder 35–40% lebar frame menelan Raka.
- EP05: dua karakter frontal 35–45% hampir semua beat, pose stiker sejajar.
- EP06: Raka 50%+ vs Adam 42% frame sama (20 dtk); CCTV 60–66 dtk badan
  memanjang, kepala menyempit — rasio kepala-badan berubah dari master.
- EP07: Adam 50–55% di panel CCTV; Raka kapsul kurus memanjang 25–30%;
  50 dtk Raka 48% vs Adam 35%.
- EP08: ukuran 15–33% tapi selalu frontal sejajar ditempel baseline sama
  di tangga/koridor/server/peta; kepala kartu subjek ±30% frame.
- EP09: pantulan Adam 34% vs Adam asli 15% frame sama; botol "AIR"
  hampir setinggi torso.
- EP10: Adam↔Raka bertukar 50%↔28–30% antar beat di lantai sama;
  panel status menyusutkan keduanya ke 15%.
- EP11: pola sama 48%↔26–28%, satu background cincin ECHO 90 detik,
  ending wash-out putih menghapus wajah.
- EP12: Adam 42% vs Nara 24% (22 dtk) lalu terbalik Nara 46% vs Adam 28%
  (28 dtk, wajah Nara meregang); kota Adam 12% tenggelam di crowd bean
  lalu 42% raksasa di tengah jalan; jari bean di insert ponsel.

Identitas dasar (rambut belah tengah, jas lab) lolos crop, tetapi gagal di
shot utuh: saat besar kepala ±45% badan dan wajah meregang kekanak-kanakan,
saat kecil badge/detail hilang. Pose frontal lengan terentang berulang;
tanpa contact shadow karakter melayang/tempelan.

## Environment

- Zebra cross = slab/balok krem tebal melayang (EP02/03/12), bukan cat jalan.
- Interior supermarket (EP04/05), lab/pusat data (EP06–09), pemulihan
  EP12 = flat canvas/panel 2D, bukan mesh ber-depth seperti kamar EP01.
- Insert UI full-frame (telepon, jam, CCTV, peta, ECHO) menggantikan adegan.
- Crowd EP12 figuran bean datar tanpa shadow; tiga bahasa visual bertabrakan
  dalam satu frame (mesh kota + bean + stiker karakter).
- HUD atas terpusat dan subtitle umumnya terbaca — satu-satunya yang konsisten.

## Titik downgrade & penyebab teknis

Downgrade mulai EP02 (skala sprite bebas per shot + slab zebra), memburuk
EP04–05 (dua karakter speaker-scale + supermarket flat), titik terendah
EP08–09 (panel UI menggantikan ruang), EP10–12 mengulang pola yang sama.
Akar teknis terkonfirmasi di kode EP12: jalur insert canvas 2D screen-space
(`drawEP12`) menggambar aktor dengan tinggi bebas per shot (470–1040 px) di
atas mesh, tanpa kunci tinggi dunia/jarak kamera, tanpa contact shadow.
QC lama lolos karena memeriksa crop identitas + kelengkapan elemen, bukan
konsistensi skala antar-shot/antar-karakter dalam frame utuh.

## Rencana revisi prioritas

Prinsip kunci sebelum render apa pun: tinggi karakter terkunci satuan dunia
(Adam 1,70 m, Raka/Nara sebanding tetap), framing wide 18–24% / medium
28–38% / close-up hanya via kamera mendekat (background ikut berubah),
larang resize satu karakter, contact shadow wajib, zebra = marka rata
perspektif mesh, insert UI jadi objek ruang, stills per beat dinilai Adam
sebelum full render.

1. **Fondasi engine (sekali, untuk semua):** pakai raster mesh per-pixel
   EP02/What If EP03 + rig master; buang jalur insert canvas screen-space;
   kunci skala di proyeksi kamera; QC baru wajib tabel tinggi % frame
   per shot dari frame aktual.
2. **Rebuild total visual:** EP08, EP09 (ruang pusat data mesh sungguhan),
   EP05, EP07, EP04, EP12 (interior pemulihan mesh + crowd proporsi benar).
3. **Rebuild staging (background dipakai ulang):** EP10, EP11 (cincin ECHO
   + kamera bergerak), EP06 (plaza/lab fondasi ada), EP02, EP03 (kota mesh
   ada; perbaiki skala/zebra/insert).
4. **Urutan kerja:** proof stills EP12 (selesai, menunggu verdict Adam) →
   kunci engine/skala dari verdict itu → EP02–03 (paling dekat layak) →
   EP04–07 → EP08–09 → EP10–12 → QC visual jujur ulang per episode,
   skor tidak boleh diklaim naik sebelum Adam melihat stills/contact.
5. **Render route:** stills lokal Remotion; full render Universe lokal
   chunk resumable / Kaggle CPU (riwayat EP02 36,4 mnt), What If tetap
   GitHub Actions banggipalok-coder/aeydam-render. Tidak ada full render
   sebelum stills disetujui Adam.

## Proof stills revisi EP12 (menunggu verdict Adam, belum full render)

Folder: `ep12-selamat-datang-kembali/revisi-proof/`
- proof-01-pemulihan.png — Adam+Nara+pod Raka, shadow kontak, panel berlapis
- proof-02-kota-ramai.png — crowd proporsi manusia, zebra perspektif mesh
- proof-03-ponsel.png — insert ponsel ECHO di tangan, latar kota ber-depth
- contact-sheet-proof.png + README.md

Skala terkunci terukur proyeksi kamera: Adam 42,7% / 42,0% / 42,9% tinggi
frame antar still (selisih <1 poin), Nara 41,3% (rasio 1,66/1,70 persis),
crowd 1,60–1,78 m. Batas jujur: 42% masih di atas rentang medium EP01
(28–38%); crowd low-poly manekin wajah minim kontras gaya chibi Adam;
zebra foreground masih terbaca lempeng abu; tangan ponsel insert dari tepi
frame belum tersambung anatomis; interior agak gelap/olive; pod Raka
sebagian tertutup Nara. Proof ini bukti arah perbaikan skala, BUKAN klaim
layak render — Adam yang menilai.
