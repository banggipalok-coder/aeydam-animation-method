# Batch 07D — Narrative HUD & Typography v1.2 CENTERED (bedah mendalam, 2026-12-07)

Status: HUD REVIEW, produksi HOLD. Paket diekstrak ke `batch07d/`
(41 file, 0 symlink). Seluruh source dibaca baris demi baris
(src/hud.py, alignment.py, voice.py, tools/build.py, overlay.py,
3 file tes, README, storyboard, subtitle-cues, test-results, Preview.html)
dan contact sheet dilihat. Kode paket TIDAK dieksekusi Muse; angka di
bawah dari laporan paket. Subprocess hanya fc-match + ffmpeg/ffprobe;
tidak ada jaringan/eval/kredensial. Catatan lingkungan Muse: Lato Black
belum terpasang (fc-match jatuh ke Noto Sans Black dan hud.py memang
menolak fallback itu), Inter tersedia; font tidak disertakan paket.

## Isi paket
Montase non-canon 10 detik 540x960 300 frame 30fps: background video 07C
288x512 di-upscale Lanczos, teks diraster native di resolusi output.
4 shot kota/jalan/kamar/lab, 4 cue narator eSpeak, 15 event kata, stem
WAV terpisah, overlay transparan 1080x1920. Bukan Remotion (eksplisit
NOT TESTED), bukan episode, hari/jam contoh bukan timeline canon,
tidak ada geometri/animasi karakter baru. v1.0/v1.1 superseded oleh
v1.2 CENTERED: semua rata tengah, subtitle kecil transparan posisi tetap.

## Arsitektur: overlay sebagai panggung terpisah
- Koordinat logis 1080x1920, skala s=width/1080; satu fungsi
  layout(meta,cue,t) -> (gambar RGBA, metrik) murni dari data+frame.
  compose() menempel overlay ke background renderer apa pun; CLI
  overlay.py mengekspor PNG transparan per frame (--no-header/
  --no-subtitle independen). Ini pola benar: HUD tidak tahu geometri,
  kamera, atau lighting; Batch 08 tinggal memilih porting ke
  React/Remotion atau compositing offline.
- Data, bukan hardcode: storyboard.json (title/chapter/episode, shot
  start/end, location/day/time, voice/voice_start) dan
  subtitle-cues.json (cue id/speaker/text/start/end absolut detik,
  words[] text/start/end). Story Memory wajib memasok metadata asli.
- STYLE sebagai token desain tunggal: subtitle_center (540,1500),
  font 50 min 42, panel_alpha 90, highlight_alpha 235, fade 0,12d,
  header_center_x 540, header_enter 0,42d, metadata_enter 0,26d,
  word_pulse 0,045. SAFE left 66 right 900 top 68 bottom 1584.
- Metrik dikembalikan tiap layout (active, boxes, rows, center,
  font_size, title/metadata bounds+entry) sehingga tes bisa membuktikan
  geometri tanpa melihat piksel — pola audit yang wajib ditiru.

## Header naratif (informasi cerita di atas)
- Gradien krem feathered: alpha 227 penuh sampai y=165, lalu smoothstep
  turun ke 0 di y=380. Tiga baris rata tengah x=540: identitas
  "AEYDAM UNIVERSE · FIKSI / CH.01 · EP.xx" (Inter ExtraBold 26 +
  Medium 24), judul Lato Black uppercase adaptif 79→45 langkah 2 agar
  muat lebar 930 satu baris, kata terakhir aksen terracotta #A8422A
  sisanya navy #172434, bayangan offset+blur; baris metadata lokasi
  ExtraBold 28 + kapsul navy "HARI xx · hh.mm" 25 dengan titik status
  kuning berdenyut sin^2 periode 2,1d + halo.
- Animasi masuk: ease-out kubik, identitas+judul 420ms dengan travel
  vertikal 5/10px, metadata 260ms per pergantian shot travel 8px;
  layer dirender terpisah lalu alpha dikalikan. Metadata berubah tepat
  di cut shot, bukan meluncur antar-lokasi.
- Judul diukur per kata+gap agar yang rata tengah adalah tinta visual,
  bukan kotak teks; sama untuk grup lokasi+kapsul diukur sebagai satu
  grup lalu ditengahkan (bukan label kiri/kanan tepi).

## Subtitle dinamis (inti pelajaran)
- Posisi TETAP: pusat panel (540,1500) = 78% tinggi, per-shot
  subtitle_y sengaja diabaikan (dites). Stabilitas posisi mengalahkan
  adaptasi per shot; konsekuensinya komposisi shot wajib mengosongkan
  zona itu dari wajah/petunjuk/properti penting.
- Token slot anti-geser: lebar tiap kata diukur max(Inter Medium,
  Inter ExtraBold) sebelum wrap, jadi kata aktif menebal tanpa menggeser
  kata lain atau panel. Panel juga tetap identik lintas highlight
  (dites byte/box). Ini pelajaran terpenting 07D.
- Wrap maks lebar 670 (menyisakan rel kanan platform), maks 2 baris,
  font turun 50→42 langkah 2; lebih dari itu error "split cue" —
  memaksa pemecahan frasa di naskah, bukan mengecilkan teks tanpa batas.
  Kata tunggal >670 juga error.
- Panel kapsul gelap alpha 90/255 (~35%), radius 27, feather blur 2px,
  outline krem alpha 28: bukan slab hitam opak. Keterbacaan ditopang
  bayangan teks blur + stroke tipis, bukan panel pekat.
- Kata aktif: kapsul kuning hangat alpha 210→235 ease smoothstep 85ms,
  teks navy ExtraBold, pulse ukuran 4,5% sin(pi*elapsed/0,18), halo
  kuning blur. Kata lain putih Medium. Cue fade in/out 120ms.
- 50px di 1080 ≈ 16-17px ekuivalen di layar HP 360dp: terbaca tapi
  ramping; panel 35% di atas adegan terang mengandalkan bayangan —
  tes paket hanya geometri, belum kontras/luminans latar.

## Alignment: kata dari audio aktual, gagal tertutup
- alignment.py words_from_elevenlabs(): menerima alignment atau
  normalized_alignment dari respons ElevenLabs convert-with-timestamps,
  validasi panjang array sama, karakter tunggal, timestamp finite
  0<=start<=end dan monoton, lalu kelompokkan karakter per \S+ menjadi
  kata dengan end=max char-end + offset adegan. Tanpa alignment =
  ValueError, tidak ada timing tebakan. Dites hanya fixture sintetis;
  belum panggilan API nyata.
- eSpeak voice.py: callback ctypes event WORD onset per kata, end =
  onset berikutnya atau akhir ujaran, jadi jeda ditahan highlight.
  Hanya uji timing; produksi tetap ElevenLabs voice registry.
- validate_cues(): cue dan kata berurutan tidak tumpang tindih di
  dalam durasi. active_word(): start<=t<end.
- Batas: alignment kata untuk subtitle, BUKAN fonem/viseme lip-sync
  (itu jalur Batch 03 dari audio final). normalized text bisa beda
  dari naskah (angka "03.17", tanda baca menempel token) wajib review;
  tidak ada cek karakter-vs-naskah dan tidak ada diarization pembicara.

## Build & tes paket
- build.py: synth eSpeak per shot, resample linear ke 48kHz, normalisasi
  per baris, musik pad sinus sintetis, stem line/narrator/music/mix,
  pipe rawvideo ffmpeg decode 07C -> Pillow compose -> encode x264
  crf19 + AAC, sampel frame + base + overlay, contact sheet,
  before/after, assert safe area tiap frame, fixture alignment,
  ffprobe 300 frame, peak audio 0,77.
- Tes: 12 judul Chapter 01 x 2 resolusi rata tengah dalam bounds,
  midpoint 15 kata active benar, overlay 1080 deterministik byte sama,
  panel tetap lintas kata, pusat subtitle tetap semua shot, legacy
  subtitle_y diabaikan, dua baris aman di 540+1080, animasi header/
  metadata/highlight berubah antar-frame tapi box tetap.
- Kelemahan tes: menulis ulang test-results.json (efek samping),
  tanpa uji kontras/keterbacaan, tanpa safe area platform nyata,
  tanpa dialog panjang/pembicara ganda, tanpa font terpasang di
  lingkungan Muse, alignment sintetis saja.

## Kritik saya
1. Header persisten ~20% tinggi frame (gradien sampai y=380) dengan
   judul episode terus-menerus terasa poster editorial dan bertabrakan
   dengan Bible "sedikit teks, branding maks ~1 detik". Target CEO
   "informasi cerita di atas" terpenuhi, tapi Batch 08 wajib A/B:
   persisten penuh vs judul masuk 2-3 detik lalu menyusut jadi
   lokasi/waktu saja. Keputusan CEO, bukan saya ubah sendiri.
2. Inkonsistensi safe area: subtitle dibatasi right=900, header judul
   lebar 930 (75-1005) melewati batas kanan yang sama; UI atas TikTok/
   Shorts/Reels berbeda-beda. Safe area paket konservatif, bukan
   jaminan platform — wajib uji crop per platform di HP.
3. Field speaker ada di cue tapi HUD tidak memakainya. Dialog
   Adam/Raka/Nara/ECHO butuh pembeda pembicara (aksen warna per
   karakter dan/atau nama hanya saat offscreen/ambigu; ECHO gaya
   sistem sendiri) tanpa mengubah posisi tetap.
4. Highlight karaoke tiap kata cocok narator, untuk dialog drama bisa
   terasa caption TikTok dan mengalihkan dari akting; pertimbangkan
   intensitas per jenis cue (narasi penuh, dialog lebih halus).
5. Semantik HARI/jam HUD harus didefinisikan Story Memory: waktu sesi
   simulasi, bukan jam pasif snapshot 03.17; salah label = bocor
   spoiler/konflik canon. Label FIKSI sudah benar dipertahankan.
6. Aksen kata terakhir judul arbitrer secara gramatikal; untuk judul
   seperti "Rekaman Pukul 03.17" aksen jatuh di angka — cek per judul.
7. Panel transparan di adegan pagi terang (kamar) paling lemah
   kontrasnya di contact sheet; produksi perlu alpha adaptif dari
   luminans latar di belakang panel + uji kontras terukur.
8. Background upscale 288 dan Adam sprite datar warisan 07C: HUD rapi
   tidak membuktikan kualitas frame 1080 final.

## Cara pakai produksi sendiri
1. Komponen HUD React/Remotion dari token STYLE + skema storyboard/cue
   yang sama; teks diraster native 1080, font Lato Black + Inter
   Medium/ExtraBold di-embed (lisensi OFL, file tidak dari paket).
2. Token slot diukur dua weight sebelum render (canvas measureText
   atau precompute), panel+pusat dikunci tes seperti paket.
3. Cue dari ElevenLabs convert-with-timestamps audio final + offset
   penempatan baris; validasi vs naskah, review normalisasi angka/
   tanda baca; pecah frasa <=2 baris, cek kecepatan baca (CPS) dan
   durasi minimum cue; viseme lip-sync jalur terpisah.
4. Pembeda pembicara per karakter, alpha panel adaptif luminans,
   safe area per platform diuji di HP, komposisi shot mengosongkan
   zona subtitle y=1500 dan zona header.
5. Keputusan CEO sebelum Batch 08 dikunci: header persisten vs
   menyusut, intensitas highlight dialog vs narasi.

07A geometri + 07B cahaya + 07C kamera/VFX + 07D HUD lengkap.
Menunggu Batch 08 Final Integration & Benchmark + persetujuan CEO.
Produksi HOLD.
