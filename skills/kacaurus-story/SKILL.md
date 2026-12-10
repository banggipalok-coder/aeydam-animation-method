---
name: kacaurus-story
description: Buat video cerita episodik 3D blocky chibi ala Kacaurus (TikTok @kacaurus) versi orisinal — misteri kecil sehari-hari di dunia kampus/kos, narasi orang pertama "gue", caption putih tebal, twist dari petunjuk kecil, ending TAMAT/BERSAMBUNG. Protagonis: Adam, mahasiswa. Build Blender 3D beneran. Gunakan untuk "buat episode baru", "tulis naskah ala Kacaurus", "storyboard episode", atau "lanjutkan series Adam".
---

# Kacaurus Story — video cerita 3D blocky episodik versi Adam

Skill ini adalah **peniru gaya (style homage)** dari video TikTok @kacaurus, hasil analisa 8 video referensi pada 2026-12-04 (lihat `~/workspace/papercut-series/kacaurus-analysis/ANALYSIS.md`). Bukan jiplakan 1:1 — aset 3D asli, karakter Raka/Dimas/Nadia, dan cerita Kacaurus **tidak boleh dicopy**. Yang ditiru: struktur cerita, ritme, bahasa visual, dan cara twist dibangun dari petunjuk kecil. Cerita, tokoh, dan desain semuanya **orisinal versi Adam**.

> **Keputusan final Adam (2026-12-04):**
> - Tokoh utama **NAMANYA ADAM** (nama user), bukan Nagi.
> - Desain dan sifat karakternya **milik Adam sendiri** — kalem, santai, deadpan, jenius, jeli memperhatikan detail kecil. **LUPAKAN SOAL NAGI** (diputuskan Adam 2026-12-04): Adam bukan Nagi dan tidak lagi "ala Nagi" — jangan kaitkan sifat/desain Adam dengan Nagi, Blue Lock, atau V3 papercut.
> - **Desain visual: baru total dari nol** dalam gaya 3D blocky ala Kacaurus. **JANGAN** pakai sheet papercut Nagi V3 (tanpa rambut putih spiky, tanpa jersey biru Blue Lock 11, tanpa tulisan AEYDAM, tanpa gaya papercut). V3 papercut dinilai TIDAK COCOK untuk seri ini.
> - Format **episodik**: tiap episode cerita misteri kecil sehari-hari yang berdiri sendiri, tapi dalam satu dunia/series yang sama, dengan kontinuitas antar episode.
> - **Handle tetap @aeydmotion** (bukan @kacaurus — itu punya orang lain). Watermark, logo, dan outro pakai **@aeydmotion**.
> - **Setting MAHASISWA / anak kuliah — BUKAN anak SMA.** Dunia Adam: kampus, kelas kuliah, kantin kampus, perpustakaan, kos, warung, jalan kampus. Tidak ada Ruang 9, tidak ada seragam putih-abu.
> - **Episode 01 = PERKENALAN saja** — kenalkan Adam, latar (kampus + kos), dan tokoh yang SERING MUNCUL saja. Tokoh tambahan lain ditambahkan di episode-episode berikutnya, jangan paksakan semua tokoh di Ep 01. Detail di `~/workspace/papercut-series/kacaurus-analysis/EP01-BRIEF.md`.
> - **VO multi-karakter:** episode mendatang ada interaksi antar karakter — suara disesuaikan per karakter/episode, bukan satu suara narator saja (lihat §5).
> - **Build: Blender 3D BENERAN** (bukan Remotion + gambar generate). Modeling karakter dari nol, rigging, set yang dipakai ulang, animasi keyframe, render Blender. Status: **Blender 4.0.2 TERINSTALL di VM 2026-12-04** (`/usr/bin/blender`, via apt mirror archive.ubuntu.com — mirror azure.archive.ubuntu.com lambat, jangan dipakai lagi). Workflow lengkap di §9.

## 1. Gaya dalam satu kalimat

Misteri kecil sehari-hari di dunia kampus/kos Indonesia, diceritakan santai oleh Adam sendiri ("gue"), dengan karakter 3D blocky chibi, caption putih tebal yang mengikuti kata demi kata, dan twist yang jawabannya ternyata sudah ada di depan mata sejak awal — di petunjuk kecil yang penonton kira tidak penting.

## 2. Anatomy video Kacaurus (hasil analisa)

| Elemen | Ciri khas |
|---|---|
| Format | Vertikal 9:16 (referensi 576×1024, produksi 1080×1920), 30 fps, h264 + AAC |
| Durasi | Dua jenis: **pendek 1–2 menit** (cerita satu misteri, satu twist) dan **seri panjang 6–8 menit** (Seri 28: 6m28s, Seri 30: 8m12s, cerita berlapis + subplot). Ep 01 Adam ditargetkan **~2 menit** (perkenalan saja, diputuskan Adam 2026-12-04). |
| Narasi | VO narator orang pertama "gue" (Adam), bahasa gaul Indonesia santai; dialog karakter diselingi dengan suara berbeda per karakter (lihat §5) |
| Hook (0–10 dtk) | Langsung masalah + jam yang persis: "Jam tujuh lewat empat puluh lima, gue berdiri di parkiran kampus dan saku jaket Reno kosong." Waktu, tempat, dan kerugian disebut sekaligus |
| Babak 1 — Masalah | Adam menjelaskan kenapa masalah ini gawat (tugas di laptop di dalam kamar yang terkunci; deadline jam sepuluh; motor tidak bisa dibawa pulang) |
| Babak 2 — Rekonstruksi | Adam mundur selangkah demi selangkah dari kejadian terakhir (kos → kantin kampus → kelas → perpustakaan → parkiran), memeriksa tiap lokasi; tiap lokasi memberi 1 petunjuk visual |
| Babak 3 — Petunjuk | 3–5 petunjuk kecil yang tampak sepele: jam dinding kantin, helm yang masih di motor, papan kunci kos yang tiba-tiba terisi, sapu yang masih basah, coretan di papan tulis. Satu petunjuk selalu **menyesatkan dulu** sebelum jadi kunci |
| Twist | Jawaban membalik dugaan: yang dicari ternyata **mencari Adam juga** ("15 menit gue nyari kartu, 10 menitnya kartunya nyariin gue" — contoh dari referensi); pembeli misterius ternyata bapaknya Nadia (referensi); yang dikira mencontek ternyata menghafal (referensi) |
| Resolusi | Satu kalimat penutup yang merangkum ironi cerita, datar, tanpa moral menggurui |
| Ending card | **TAMAT** kuning besar + "Seri NN · Judul" + @aeydmotion, atau **BERSAMBUNG... Bagian N: Judul** untuk cerita multi-bagian |
| Outro | Layar akhir TikTok "@aeydmotion" |

### Aturan twist (wajib)
1. Twist **harus bisa ditebak ulang** — setelah twist terungkap, penonton harus bisa melihat petunjuknya sudah ada sejak awal.
2. Twist membalik **siapa yang mencari siapa**, atau **siapa sebenarnya pelakunya**, atau **arti sebuah benda** (kartu X vs XII, level 0 vs level 5, kosong = diem — contoh dari referensi).
3. Jangan twist "ternyata mimpi" / "ternyata hantu beneran" — Kacaurus selalu memberi penjelasan logis yang hangat (angin, salah paham, orang tua yang diam-diam peduli).
4. Satu episode = **satu twist utama**. Subplot boleh, tapi tidak boleh punya twist kedua yang menyaingi twist utama.

## 3. Versi Adam — series bible

Bible lengkap: `~/workspace/papercut-series/kacaurus-analysis/SERIES-BIBLE.md`. Ringkasan di bawah; kalau ada konflik, **bible yang menang**.

### 3.1 Protagonis: Adam
- **Nama: Adam.** Jangan sebut tokoh utama sebagai "Nagi" di naskah, caption, atau dialog.
- **Status:** mahasiswa semester 5, **jurusan Farmasi, Fakultas MIPA**, tinggal di kos Bu Yati, kuliah pagi. (Diputuskan Adam 2026-12-04; semester dikoreksi dari 3 ke 5 pada hari yang sama.)
- **Kepribadian (milik Adam sendiri — bukan Nagi):** tenang, santai, agak males-malesan / deadpan, reaksinya datar saat orang lain panik. Tapi otaknya cepat dan **jeli memperhatikan detail kecil** — justru karena dia santai, dia memperhatikan hal yang orang panik lewatkan. Itulah yang membuatnya bisa memecahkan misteri kecil. Dia bukan pemberani, bukan pula pengecut — dia pengamat.
- **Cara bicara:** "gue", kalimat pendek, observasi kering ("Gue baru lima menit nyari kunci. Lo udah panik duluan."), humor datang dari pengamatan, bukan dari teriakan.
- **Ciri khas detektifnya:** rekonstruksi mundur ("Jadi gue rekonstruksi, mundur dari langkah terakhir"), menghitung waktu dengan tepat (jam, menit), dan memperhatikan benda yang "salah tempat".

### 3.2 Desain visual Adam (3D baru — SELESAI 2026-12-04)
> **Status: SELESAI.** Character sheet 3D Adam dibuat dari nol di Blender.
> File: `~/workspace/adam-series/blender/adam.blend`, sheet:
> `~/workspace/adam-series/blender/renders/adam-character-sheet/00-character-sheet.png`,
> detail: `~/workspace/adam-series/blender/adam-CHARACTER.md`.
> Jangan generate/tempel gambar dari sheet papercut V3.

- **Bentuk:** kepala besar kotak/blocky chibi, badan kecil proporsional chibi (kepala ~1/3 tinggi badan), tangan-kaki pendek membulat, sepatu besar.
- **Wajah:** mata oval putih tinggi + pupil hitam, setengah tertutup (deadpan) sebagai default; alis tipis, mulut garis kecil; ekspresi minim — deadpan adalah default.
- **Kulit:** **kuning langsat `#F0C078`** (v3 — seperti orang Manado; v2 `#EECFA0` tampak abu-abu di render karena nilai linearnya pucat + lighting dingin), pipi merona peach hangat.
- **Rambut:** **hitam `#121212`, bentuk "topi" + PONI KE DEPAN** (v3, ganti belah tengah v2) — satu blok poni lebar di depan, rata menutupi dahi, tanpa belah tengah dan tanpa helai di atas mata. BUKAN rambut putih spiky V3.
- **Baju:** **hoodie hitam `#1C1C21` (warna kunci)** + kantong depan + tali putih + sabuk abu terang di pinggang (pemisah hoodie-celana); celana hitam pekat `#0A0A0D`; sneakers putih `#F2F2F0` + sol abu terang; ransel hijau zaitun terang `#54614F`. BUKAN jersey biru 11 / AEYDAM; TIDAK ADA seragam SMA.
- **Aksesori khas:** buku catatan kecil biru gelap + pulpen kuning, selalu di tangan kiri — alat "mencatat petunjuk".
- **Ekspresi:** datar (default), mikir, kaget kecil, senyum tipis (busur "‿", sengaja tipis).
- **Rig:** armature `Adam_Rig` (13 tulang), pose library: berdiri, jalan, jongkok, noleh, menunjuk, memegang, duduk.

### 3.3 Dunia & tokoh pendukung (dibangun di sekitar Adam)
Dunia Adam adalah **kampus + kos Indonesia yang sama di semua episode**. Tetapkan di Episode 01 dan JANGAN ubah diam-diam sesudahnya:
- **Setting tetap:** kampus (kelas kuliah, lorong fakultas, kantin kampus, perpustakaan, parkiran motor), kos Bu Yati (kamar Adam, teras, papan kunci), warung dekat kampus, jalan kampus. Satu peta lokasi yang dipakai ulang sebagai set Blender.
- **Tokoh pendukung (orisinal, ditentukan Muse 2026-12-04 — detail lengkap di SERIES-BIBLE.md):**
  - **Reno** — sahabat sekos/teman sekelas yang panikan dan cerewet, kontras dengan Adam yang datar. Sering jadi "korban" pertama yang melaporkan masalah.
  - **Sinta** — teman sekelas yang ceroboh dan pelupa, sering jadi pemicu misteri (barangnya hilang, janjinya ketuker, catatannya salah).
  - **Bu Ratna** — dosen wali, tegas soal deadline dan absen, tapi diam-diam peduli.
  - **Bu Yati** — ibu kos, tahu semua yang terjadi di kos, penjaga papan kunci dan gosip kos; diam-diam peduli seperti tema Kacaurus.
  - Tokoh tambahan lain (teman kampus, penjaga kantin, satpam kampus, dll) **ditambahkan di episode berikutnya, bukan di Ep 01**.
- **Aturan kontinuitas (wajib dibaca sebelum menulis episode baru):**
  1. **Bible series** (`SERIES-BIBLE.md`) mencatat: nama + desain tiap tokoh, setting, dan timeline kejadian. Episode baru WAJIB dicek terhadap bible — tokoh tidak boleh berubah sifat/desain, kejadian episode lama tidak boleh dilupakan.
  2. **Callback:** tiap episode baru minimal 1 callback kecil ke episode sebelumnya (benda, kalimat, atau kejadian yang diingat tokoh — mis. "kayak waktu kunci motor Reno dulu").
  3. **Konsekuensi bertahan:** kalau di Ep 01 Adam ketahuan punya kebiasaan mencatat petunjuk, di episode berikut tokoh lain sudah tahu kebiasaan itu dan bereaksi.
  4. **Timeline jelas:** tiap episode mencantumkan waktu (hari/jam) di bible; jangan ada dua episode yang bertabrakan waktunya tanpa alasan.
  5. **Misteri boleh bersambung** (BERSAMBUNG... Bagian 2) tapi tiap bagian harus punya penutup mini sendiri, bukan berhenti di tengah kalimat.

### 3.4 Episode 01 — Perkenalan (brief)
- **Tujuan:** penonton kenal Adam (nama, sifat deadpan + jeli), dunianya (kampus + kos), dan tokoh yang sering muncul (Reno, Bu Yati, plus cameo Sinta dan Bu Ratna).
- **Struktur tetap Kacaurus:** hook misteri kecil → Adam menjelaskan kenapa gawat → rekonstruksi/pencarian petunjuk → twist → resolusi → TAMAT.
- **Misteri Ep 01 harus KECIL dan dekat dengan Adam** (barang hilang / salah paham di kampus/kos), supaya penonton belajar cara Adam berpikir — bukan misteri besar.
- **Jangan** menjelaskan sifat Adam lewat narasi ("Adam itu jenius") — tunjukkan lewat adegan: dia yang santai malah yang pertama sadar ada yang aneh.
- **Brief lengkap:** `~/workspace/papercut-series/kacaurus-analysis/EP01-BRIEF.md` (misteri "Kunci yang Nyampe Duluan", beat sheet, tokoh, lokasi, petunjuk + twist).

## 4. Gaya visual (dari frame referensi + adaptasi versi Adam)

- **Karakter (referensi Kacaurus):** 3D blocky chibi — kepala kotak besar dengan rambut "topi" hitam tebal, mata bulat hitam, badan kecil, seragam putih + celana abu-abu + sepatu hitam besar untuk anak sekolah; name tag hitam kecil di dada. Orang tua: lebih besar, baju batik/daster, hijab untuk ibu-ibu. Sepuh: kumis/jenggot putih, sarung, topi/peci.
- **Karakter (versi Adam):** bentuk blocky chibi yang sama, tapi **pakaian mahasiswa** — kaos/hoodie/kemeja santai, celana panjang, tas ransel, sepatu sneakers; tanpa seragam, tanpa name tag sekolah. Bu Yati: daster + hijab; Bu Ratna: blazer/kemeja rapi + tas kerja. Tiap tokoh punya 2–3 warna kunci yang konsisten supaya langsung dikenali dalam satu frame.
- **Environment (referensi):** sekolah Indonesia — dinding krem + hijau bawah, lantai keramik krem, papan "RUANG 9", kantin meja taplak kotak merah-putih, parkiran motor, pos ronda kayu, rumah dengan dapur + kulkas + kentongan.
- **Environment (versi Adam):** kampus Indonesia — kelas kuliah (papan tulis, meja-kursi kayu, proyektor), lorong fakultas, kantin kampus (meja taplak kotak, etalase), perpustakaan (rak buku, meja baca), parkiran motor kampus, kos Bu Yati (kamar sempit, kasur, meja belajar, teras + **papan kunci**), warung dekat kampus, jalan kampus. Set ini dibangun sekali di Blender dan **dipakai ulang** di semua episode.
- **Palet:** hangat dan terang di siang (krem, hijau, merah taplak), gelap-biru di malam dengan satu sumber cahaya hangat (lampu kos, lampu jalan kampus, senter HP). Horor ringan: cokelat gelap + hitam, bukan merah darah.
- **Pencahayaan (Blender):** sinematik sederhana — malam = satu cahaya hangat di tengah gelap; siang = terang merata + bayangan lembut. Jangan pencahayaan datar studio. Render Eevee dulu (cepat); Cycles hanya bila perlu.
- **Kamera:** mayoritas medium shot setinggi dada + close-up wajah saat reaksi; wide shot hanya untuk memperkenalkan lokasi; over-shoulder saat Adam memeriksa petunjuk; **zoom pelan ke objek petunjuk** (kunci visual: kamera "menunjuk" petunjuk sebelum Adam menyebutnya).
- **Adegan khas:** (1) Adam jongkok memeriksa sesuatu, (2) dua tokoh berjalan berdampingan di lorong kampus, (3) close-up tangan memegang benda petunjuk, (4) tokoh memandang dari kejauhan (parkiran/lapangan kampus).

## 5. Caption, VO & suara

- **Caption on-screen:** font sans-serif putih tebal + outline hitam, huruf kapital, 1–2 baris, posisi bawah-tengah; kata kunci twist boleh kuning (contoh referensi: "TAMAT" kuning, label nama karakter kuning kecil di atas kepala). Caption mengikuti **kata demi kata** VO, bukan satu paragraf panjang.
- **Label nama:** kotak kecil di atas/bawah tokoh saat pertama muncul atau saat penting ("ADAM", "RENO", "BU YATI" — jangan pakai nama tokoh Kacaurus).
- **Kartu aturan/petunjuk:** saat aturan misteri dijelaskan, tampilkan kartu hijau/kuning di layar (contoh referensi: "ATURAN 3 — KOSONG = DIEM (tangan nempel)").
- **VO narator (Adam):** suara Adam — kalem, datar/deadpan, tempo normal, jeda di akhir kalimat penting; angka dan jam **diucapkan sebagai kata** ("jam tujuh lewat empat puluh lima", "lima belas menit"). Narasi orang pertama "gue".
- **VO multi-karakter (wajib mulai Ep 01, makin penting di episode berikutnya):**
  - Tiap karakter punya **suara sendiri yang beda**: Adam (kalem, datar, pelan), Reno (cepat, panik, nada naik-turun, cerewet), Sinta (ceria, agak meleng, tempo tidak teratur), Bu Ratna (tegas, pelan, berwibawa), Bu Yati (hangat, santai, logat ibu-ibu).
  - Pilih voice per karakter **per episode** dan catat di bible (voice sheet). **VO pakai Google AI Studio (Gemini TTS) — praktis, pilihan voice bebas per karakter** (diputuskan Adam 2026-12-04). Aturan Gemini 3.8 Flash TTS: satu voice per karakter per run, style instructions di field terpisah (bukan di teks), angka dieja sebagai kata, satu mood per run. ElevenLabs Pro Adam boleh dipakai bila butuh voice yang lebih konsisten antar episode.
  - **Jangan** satu voice membacakan semua dialog dengan nada sama. Narator Adam boleh memerankan dialog pendek, tapi kalau ada interaksi 2+ karakter dalam satu adegan, pakai voice berbeda per karakter.
  - VO direkam per karakter per adegan (bukan satu file utuh untuk semua suara) — lalu dipotong/disusun mengikuti timing adegan. Narasi Adam sendiri boleh satu file utuh seperti episode papercut kemarin, lalu dipotong per scene.
  - Dialog ditulis di naskah dengan label pembicara (`ADAM: ...`, `RENO: ...`) supaya jelas siapa ngomong apa saat generate VO.
- **Musik/SFX:** musik latar pelan, hampir tidak terasa; SFX ditekankan pada petunjuk (bel kampus, suara motor, kunci, langkah di lorong). Keheningan dipakai sebagai ketegangan, terutama di adegan malam.
- **Watermark/logo:** kiri atas nama series + **@aeydmotion**, konsisten di semua episode. Jangan pakai logo Kacaurus.

## 6. Gaya cerita & narasi (lanjutan)

- **Bahasa:** Bahasa Indonesia gaul sehari-hari, "gue/lo", "nggak", "banget", "tadi pagi", "kayak biasa". Tanpa bahasa baku, tanpa penjelasan bertele-tele. Anak kuliah: "tugas", "deadline", "kelas", "kos", "mabar", "nugas".
- **Struktur kalimat VO:** pendek, satu observasi per kalimat. Detail spesifik, bukan umum: "nasi uduk dua, duduk di depan Sinta" (bukan "makan di kantin").
- **Waktu adalah petunjuk:** jam disebut berkali-kali dan harus konsisten (07.45, 08.00, 15 menit nyari, 10 menit...). Ketidakcocokan waktu = petunjuk.
- **Benda sehari-hari jadi petunjuk:** kunci motor, helm, kartu perpus, papan kunci kos, gelas es teh, coretan papan tulis, buku catatan. Benda yang "salah tempat" selalu penting.
- **Orang yang diam-diam peduli:** tema berulang di referensi — Abah begadang, Mama mengantar kartu, Pak Haji memesan seblak level 0. Versi Adam: Bu Yati yang diam-diam menyimpan kunci yang jatuh, Bu Ratna yang diam-diam memberi perpanjangan deadline, Reno yang panik karena sebenarnya peduli. Twist sering berujung pada kepedulian yang tidak diucapkan.
- **Horor ringan (opsional):** gelap, mati lampu kos, suara angin — tapi selalu ada penjelasan logis dan hangat di akhir. Jangan jumpscare, jangan hantu beneran.
- **Game/kenal budaya anak kuliah:** referensi memakai Free Fire sebagai bahasa sehari-hari tokoh — versi Adam boleh memakai referensi game/medsos/kampus yang sama-sama dikenal penonton, secukupnya, jangan jadi iklan game.

## 7. Beat sheet episode (template)

Untuk episode pendek (1–2 menit, ~150–250 kata VO — dipakai Ep 01, perkenalan), menengah (3–5 menit, ~450–650 kata VO), dan panjang (6–8 menit, ~600–900 kata VO), pakai tulang yang sama:

| # | Beat | Isi | Durasi pendek (Ep 01, ~2 mnt) | Durasi menengah | Durasi panjang |
|---|---|---|---|---|---|
| 1 | Hook | Jam + tempat + masalah, satu kalimat | 0–10 dtk | 0–15 dtk | 0–15 dtk |
| 2 | Kenapa gawat | Konsekuensi kalau masalah tidak selesai | 10–20 dtk | 15–45 dtk | 15–60 dtk |
| 3 | Perkenalan | (Khusus Ep 01) Siapa Adam, dunianya, tokoh yang muncul — diselipkan di tengah masalah, bukan ceramah | 20–35 dtk | 45–90 dtk | — |
| 4 | Rekonstruksi | Mundur dari langkah terakhir, lokasi 1 | 35–70 dtk | 1,5–2,5 mnt | 1–2 mnt |
| 5 | Lokasi 2 + petunjuk 1–2 | Petunjuk tampak sepele; satu menyesatkan | 70–85 dtk | 2,5–3,5 mnt | 2–4 mnt |
| 6 | Jalan buntu | Adam mentok / salah duga (penting: penonton ikut salah) | 70–85 dtk | 3,5–4 mnt | 4–5 mnt |
| 7 | Petunjuk kunci | Benda/waktu yang "salah" akhirnya disadari | 85–100 dtk | 4–4,5 mnt | 5–6 mnt |
| 8 | Twist | Jawaban terungkap, dibalik | 100–110 dtk | 4,5–5 mnt | 6–7 mnt |
| 9 | Resolusi | Satu kalimat penutup yang merangkum ironi | 110–120 dtk | 5–5,5 mnt | 7–8 mnt |
| 10 | Kartu akhir | TAMAT + "Seri NN · Judul" / BERSAMBUNG | akhir | akhir | akhir |

## 8. Shot list template (per episode)

Satu baris per beat: `t (dtk) | VO (dengan label pembicara) | CAPTION | SHOT (kamera + lokasi + set Blender) | TOKOH | PROP/PETUNJUK | SFX/MUSIK | FILE BLENDER (scene/shot)`. Aturan: tiap petunjuk muncul di layar **minimal 2 kali** (sekali saat ditemukan, sekali saat twist — penonton harus bisa "mengingat" gambarnya). Zoom ke petunjuk minimal 1 detik, jangan kurang. Tiap shot dicatat scene Blender-nya supaya animasi bisa di-render per shot dan dirakit belakangan.

## 9. Workflow (ide → render) — Blender 3D beneran

**Fase 0 — Sekali saja (fondasi, paling lama):**
0. Verifikasi Blender: `blender --version` — **sudah terinstall 4.0.2** (`/usr/bin/blender`, 2026-12-04). Jangan install ulang dari blender.org (domainnya ke-block 403 di VM ini) dan jangan pakai mirror azure.archive.ubuntu.com (lambat).
0. **Modeling Adam dari nol** (blocky chibi 3D): kepala kotak, badan kecil, pakaian mahasiswa, tas ransel, buku catatan. Buat juga ekspresi dasar (datar, mikir, kaget kecil, senyum tipis) sebagai shape key / pose.
0. **Rigging:** armature sederhana (tangan, kaki, kepala, badan) + pose library: jalan, berdiri, jongkok, noleh, menunjuk, memegang benda, duduk.
0. **Modeling tokoh pendukung** (Reno, Sinta, Bu Ratna, Bu Yati) dengan rig yang sama strukturnya, beda proporsi/warna/baju.
0. **Set kampus/kos:** kelas, lorong, kantin kampus, perpustakaan, parkiran motor, kamar kos Adam, teras + papan kunci, warung. Satu file `.blend` per lokasi, dipakai ulang semua episode.
0. **Template render:** vertikal 1080×1920, 30 fps, Eevee (cepat) sebagai default; Cycles hanya untuk shot malam/close-up yang butuh cahaya lebih halus. Simpan preset kamera (medium, close-up, wide, over-shoulder, zoom petunjuk).

**Per episode:**
1. **Ide (5 menit):** satu kalimat misteri + benda petunjuk + twist. Uji: "bisakah twist ditebak ulang dari petunjuk?" Kalau tidak, buang.
2. **Bible check:** buka `SERIES-BIBLE.md` — cocokkan tokoh, setting, timeline; catat callback ke episode lama; daftarkan tokoh baru bila ada (jangan diam-diam).
3. **Naskah:** tulis VO lengkap (narasi "gue" + dialog berlabel pembicara), lalu beat sheet §7. Simpan `narration/script.json` (satu baris per kalimat, dengan field `speaker`).
4. **Storyboard:** shot list §8 + deskripsi visual per shot (lokasi/set Blender, tokoh, prop). Referensi frame ada di `~/workspace/papercut-series/kacaurus-analysis/frames/`.
5. **VO multi-karakter:** generate per karakter per adegan (Gemini TTS / ElevenLabs — lihat §5); angka dieja sebagai kata; simpan per file `vo/<karakter>_<adegan>.wav`, lalu susun mengikuti timing.
6. **Animasi (Blender):** blokir pose per shot dari pose library → keyframe jalan/noleh/gesture → lip-sync kasar (mulut buka-tutup mengikuti VO, tidak perlu akurat per fonem) → lighting per shot.
7. **Render:** render per shot (bukan satu render panjang) — Eevee, 1080×1920, 30 fps, PNG sequence atau MP4 per shot; kalau RAM mepet, render shot demi shot berurutan lalu rakit. Verifikasi tiap shot dengan ffprobe + tonton.
8. **Rakit + caption:** susun shot di ffmpeg / Remotion / CapCut, tempel caption kata-per-kata sinkron VO, kartu aturan/TAMAT, watermark @aeydmotion, musik + SFX, loudness ~-14 LUFS.
9. **QA (§10) → TAMAT → update bible** dengan kejadian, tokoh baru, dan callback episode ini.

## 10. Checklist QA (sebelum TAMAT)

- [ ] Hook menyebut jam + tempat + masalah dalam 10 detik pertama.
- [ ] Twist bisa ditebak ulang; semua petunjuk kunci sudah tampil sebelum twist.
- [ ] Jam/waktu konsisten di seluruh episode dan dengan bible.
- [ ] Adam bereaksi datar/deadpan saat orang lain panik (minimal 1 adegan).
- [ ] Caption putih tebal + outline hitam, tidak menutupi wajah/prop petunjuk.
- [ ] Tidak ada nama/desain tokoh Kacaurus (Raka/Dimas/Nadia) yang nyasar; handle yang tampil **@aeydmotion**, bukan @kacaurus.
- [ ] Tidak ada elemen papercut V3 (rambut putih spiky, jersey 11, AEYDAM); tidak ada seragam SMA / Ruang 9.
- [ ] Karakter dan set konsisten dengan bible (baju, warna kunci, lokasi sama seperti episode sebelumnya).
- [ ] Tiap karakter ngomong dengan voice-nya sendiri; dialog tidak dibacakan satu voice yang sama.
- [ ] Kartu TAMAT/BERSAMBUNG benar (nomor seri + judul).
- [ ] Callback ke episode sebelumnya ada (kecuali Ep 01).
- [ ] Audio: VO jelas, musik tidak menutupi dialog, loudness ~-14 LUFS.
- [ ] Durasi dan format vertikal benar (1080×1920, 30 fps); render Blender bersih (tidak ada objek hilang / rig patah / tekstur pink).

## 11. Yang TIDAK boleh

- Menjiplak karakter, nama, dialog, atau adegan Kacaurus (Raka, Dimas, Nadia, Bu Euis, Mang Ujang, Pak Haji, kartu ujian hilang, hafalan kentongan, seblak Pak Haji, bubu di tembok) — jadikan referensi struktur saja.
- Memakai aset/logo/watermark Kacaurus atau mengklaim video ini buatan Kacaurus.
- Memakai sheet/gambar papercut Nagi V3 sebagai referensi visual.
- Twist "ternyata mimpi", hantu beneran tanpa penjelasan, atau moral menggurui di akhir.
- Menyebut tokoh utama "Nagi" — namanya **Adam**.
- Setting SMA / seragam putih-abu / Ruang 9 — dunianya **kampus + kos**.
- Build pakai Remotion + gambar generate sebagai pengganti Blender — itu jalan pintas yang sudah ditinggalkan; Blender 3D adalah jalurnya.
