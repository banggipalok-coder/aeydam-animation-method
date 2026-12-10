---
name: blender-animation
description: Animasi karakter 3D blocky chibi di Blender via Python (bpy) headless — walk cycle, idle hidup (napas/bobbing/ayun tangan/noleh), gesture mengikuti VO, squash & stretch ringan, gerakan kamera, timing dan easing. Pakai setiap kali menganimasikan tokoh series Adam (rig 13 bone, Blender 4.0.2) atau karakter blocky lain, terutama supaya gerakan tidak kaku seperti patung. Pasangan skill kacaurus-story (cerita); skill ini khusus gerakannya.
---

# Blender Animation — karakter blocky yang hidup, bukan patung

Dibuat 2026-12-05 setelah Episode 01 series Adam dinilai user "kaku banget":
karakter diam total sambil VO jalan, pose ganti pose tanpa gerakan di antaranya.
Skill ini adalah obatnya. Baca bersama `kacaurus-story` (cerita/dunia/tokoh);
skill ini mengatur **bagaimana tokoh bergerak** di setiap shot.

Konteks teknis tetap:
- Blender **4.0.2**, headless: `blender --background --python script.py`
  (API Action lama: `action.fcurves` masih ada di 4.0 — jangan pakai API
  layered/slotted action Blender 4.4+/5.x dari tutorial baru).
- Rig sederhana **13 bone** per tokoh (root/pinggul, badan, kepala, lengan
  atas/bawah ×2, kaki atas/bawah ×2, ±1), mesh blocky chibi, vertex-group
  rig + Armature modifier (bukan parenting mesh ke bone).
- Render vertikal 1080×1920, **30 fps**, Eevee, per shot.
- Pose library yang sudah ada: berdiri, jalan, jongkok, noleh, menunjuk,
  memegang, duduk. Pose library adalah **titik awal**, bukan animasi jadi.

## Aturan nomor satu: tidak ada yang diam total

Kekakuan Episode 01 bukan karena posenya jelek, tapi karena di antara pose
tidak ada gerakan sama sekali. Maka:

1. **Karakter tidak boleh diam total lebih dari 12 frame (0,4 detik)**
   selama ia ada di layar dan shot-nya bukan freeze-frame yang disengaja
   (mis. beat komedi "diam menatap kamera" — itu pun maksimal ~1 detik dan
   harus terasa disengaja).
2. Setiap karakter yang terlihat selalu punya **lapisan idle** (lihat §3),
   termasuk yang sedang tidak bicara dan yang di latar.
3. **Kamera tidak boleh diam total** kecuali shot petunjuk close-up yang
   memang butuh dibaca penonton (itu pun beri drift sangat pelan, §6).
4. Transisi antarpose selalu lewat gerakan, tidak pernah potong pose di
   tengah shot (cut antarshot boleh, teleport pose dalam shot tidak).

Kalau ragu, tambahkan gerakan kecil. Gerakan kecil yang berlebihan sedikit
jauh lebih baik daripada patung.

## 1. Prinsip animasi yang dipakai (versi blocky chibi)

Dari 12 prinsip klasik, ini yang paling menentukan untuk gaya kita:

- **Timing & spacing** — rasa berat dan hidup datang dari jarak antarpose,
  bukan jumlah keyframe. Gerakan cepat = pose berjauhan; gerakan pelan =
  pose berdekatan. Jangan spacing rata (linear) untuk gerakan organik.
- **Slow in / slow out (easing)** — hampir semua gerakan mulai pelan,
  cepat di tengah, berhenti pelan. Interpolasi default **BEZIER** dengan
  handle auto-clamped. LINEAR hanya untuk benda mekanis (kipas, roda,
  jarum jam). CONSTANT hanya untuk blocking, tidak pernah untuk render final.
- **Anticipation** — sebelum aksi besar ada ancang-ancang kecil berlawanan
  arah: jongkok sedikit sebelum melompat/berdiri, badan mundur sedikit
  sebelum menunjuk, kepala menunduk sebelum menoleh cepat. 3–6 frame cukup.
- **Follow-through & overlap** — bagian tubuh tidak berhenti bersamaan:
  kepala menyusul badan 2–3 frame, lengan menyusul bahu, rambut/aksesoris/
  tas menyusul terakhir. Di bpy: geser keyframe tiap bone dengan offset
  frame yang berbeda (kepala +2, lengan +3 dari badan).
- **Arcs** — ujung tangan/kepala bergerak melengkung, bukan garis lurus
  kaku. Rotasi bone alami menghasilkan arc; jangan menganimasikan lokasi
  ujung anggota badan secara linear.
- **Squash & stretch ringan** — blocky chibi boleh, tapi tipis saja:
  badan memendek 2–4% saat mendarat/jongkok, memanjang 2–3% saat bangkit
  cepat. Skala hanya di bone root/badan, **jangan** keyframe scale di bone
  anggota badan (merusak proporsi mesh kotak). Volume dijaga: pendek →
  sedikit lebih lebar.
- **Exaggeration secukupnya** — Reno panik boleh berlebihan (tangan di
  kepala, badan goyang), Adam tetap deadpan: gerakannya kecil, lambat,
  hemat. Kontras gerakan antar tokoh adalah bagian dari komedinya.
- **Secondary action** — gerakan pendukung saat aksi utama: Adam menulis
  sambil sesekali melirik, Reno bicara sambil menggaruk kepala / memegang
  HP, Bu Yati bicara sambil menyapu pelan. Satu secondary action per shot
  cukup, jangan ramai.

## 2. Workflow per shot (blocking → polish)

1. **Blocking** — letakkan pose kunci (key pose) di frame yang tepat
   mengikuti VO: awal kalimat, kata yang ditekankan, akhir kalimat.
   Satu pose kunci per gagasan, bukan per kata.
2. **Breakdown** — tambahkan pose peralihan yang menentukan arc dan
   spacing (mis. di tengah noleh, kepala sedikit menunduk dulu).
3. **Spline** — semua interpolasi BEZIER auto-clamped; periksa overshoot
   yang tidak diinginkan (tangan menembus badan, kaki melayang).
4. **Polish** — tambahkan lapisan idle (§3), overlap offset antar bone,
   kedipan mata, gerakan kamera (§6). Polish bukan opsional — shot tanpa
   polish adalah shot Episode 01.
5. **Cek diam** — sebelum render, periksa: ada rentang >12 frame di mana
   karakter + kamera sama-sama diam? Kalau ada, tambahkan gerakan.

## 3. Lapisan idle (wajib di semua shot)

Idle adalah gerakan latar yang membuat tokoh terasa bernapas. Terapkan ke
**semua** karakter di layar, dengan fase berbeda per tokoh (jangan sinkron,
nanti terlihat seperti robot paduan suara):

- **Napas/bobbing badan** — bone badan naik-turun ±0,01–0,02 unit,
  siklus 60–90 frame (2–3 detik), easing sine/bezier halus. Adam lebih
  pelan dan kecil; Reno lebih cepat dan besar.
- **Ayun lengan halus** — lengan berayun ±2–4° mengikuti napas, berlawanan
  fase kiri-kanan.
- **Geser berat badan** — pinggul bergeser kiri-kanan sangat pelan
  (±0,01 unit, siklus 90–150 frame) saat berdiri lama.
- **Gerakan kepala kecil** — kepala mengangguk/miring ±1–3° tidak beraturan;
  sesekali melirik ke arah lawan bicara atau benda yang dibicarakan
  (mata/kepala mengikuti topik dialog = terasa hidup dan membantu cerita).
- **Kedip** — kelopak/mata menutup 2–3 frame setiap 2–5 detik, acak,
  tidak bersamaan antar tokoh. Kalau mata berupa mesh terpisah, skala Y
  mata ke ~0,1 selama kedip; kalau ekspresi berupa set mesh, tukar ke
  ekspresi mata tertutup selama 2–3 frame.

Di bpy, idle paling gampang dibuat prosedural: untuk tiap frame shot,
hitung offset sinus dengan fase per tokoh, tambahkan ke rotasi/lokasi bone,
lalu keyframe. Keyframe idle tiap 5–10 frame cukup (bezier menghaluskan);
tidak perlu tiap frame.

## 4. Walk cycle (jalan beneran, bukan meluncur)

Kesalahan klasik: badan berpindah tempat tapi kaki diam = meluncur seperti
hantu. Walk cycle blocky chibi, 30 fps:

- **Satu siklus penuh 20–28 frame** (chibi langkahnya pendek dan cepat;
  Reno 20–24, Adam santai 26–30). Empat pose kunci per langkah:
  contact (kaki depan menyentuh tanah) → down (badan terendah) →
  passing (kaki melewati kaki tumpu) → up (badan tertinggi), lalu cermin
  untuk kaki sebelah.
- **Bobbing badan** — badan naik di passing/up, turun di contact/down,
  amplitudo ±0,02–0,04 unit, dua kali per siklus penuh.
- **Ayun lengan berlawanan kaki** — lengan kiri maju saat kaki kanan maju,
  ±15–25° untuk jalan santai, lebih besar kalau buru-buru/panik.
- **Kepala stabil** — kepala ikut bobbing tapi lebih kecil dan terlambat
  2 frame (overlap); jangan sampai kepala ikut bergoyang liar.
- **Kecepatan badan = panjang langkah** — jarak tempuh per siklus harus
  cocok dengan ayunan kaki, kalau tidak kaki terlihat selip (foot sliding).
  Cek: saat kaki contact, kaki itu harus diam relatif terhadap tanah.
- **Mulai & berhenti** — jangan langsung kecepatan penuh: 4–6 frame
  anticipation (condong ke depan sedikit) lalu langkah pertama lebih
  pendek; berhenti dengan langkah mengecil + badan menetap (settle)
  3–5 frame, bukan berhenti mendadak seperti nabrak tembok tak terlihat.
- Jalan sambil bicara boleh, tapi gesture tangan dikurangi supaya tidak
  bertabrakan dengan ayunan lengan.

## 5. Gesture mengikuti VO

- **Satu gesture per gagasan/kalimat**, dimulai tepat sebelum atau pada
  kata yang ditekankan (gesture mendahului kata ±2–4 frame terasa alami).
- Adam: gesture hemat — angkat satu tangan sedikit, anggukan kecil,
  menunjuk sekali. Deadpan-nya justru lucu karena yang lain heboh.
- Reno: gesture besar dan cepat — dua tangan, badan ikut, kepala ikut.
- Bu Ratna: gesture tegas terkontrol — telunjuk, tangan di pinggang,
  anggukan pendek. Bu Yati: hangat — tangan terbuka, miring kepala.
  Sinta: ceria — lompat kecil, lambaian, miring badan.
- **Lip-sync kasar** — mulut buka-tutup mengikuti amplop suara VO
  (buka saat vokal keras, tutup di jeda), tidak perlu per fonem.
  Mulut yang diam total saat tokoh bicara adalah sumber kekakuan besar;
  mulut yang bergerak kasar jauh lebih baik daripada mulut diam.
- Yang **tidak** bicara tetap bereaksi: angguk, geleng, kaget kecil,
  melirik pembicara. Reaksi pendengar membuat adegan terasa dua arah.

## 6. Kamera

- **Drift pelan selalu** — kamera bergerak sangat pelan (dolly masuk
  2–5% selama shot, atau geser lateral kecil) bahkan di shot dialog diam.
  Kamera diam total + karakter diam total = foto, bukan video.
- **Push-in untuk penekanan** — zoom/dolly masuk lebih terasa (5–10%)
  saat petunjuk ditemukan atau kalimat penting; pull-out saat resolusi.
- **Ikuti aksi** — kalau tokoh berjalan, kamera menggeser mengikuti dengan
  sedikit keterlambatan (lag 3–6 frame) supaya terasa seperti kameramen,
  bukan menempel kaku di tokoh.
- Semua gerakan kamera BEZIER halus, tanpa perubahan arah mendadak.
  Shake hanya untuk momen kaget/komedi, sangat kecil dan singkat.
- Close-up petunjuk: drift paling pelan, beri penonton ≥1 detik membaca.

## 7. Timing mengikuti VO

- Shot disusun mengikuti **durasi klip VO aktual**, bukan rencana naskah.
- Pose kunci diletakkan pada kata bertekanan; jeda antar kalimat diisi
  reaksi/idle, bukan kekosongan.
- Beat komedi: setelah punchline, tahan 0,3–0,7 detik (tokoh tetap idle,
  kamera drift) sebelum cut — jeda itu yang membuat lucu, tapi tahan
  dengan gerakan kecil, bukan freeze.
- Transisi antarshot: cut pada gerakan (match on action) terasa lebih
  hidup daripada cut saat semua diam.

## 8. Pola bpy (Blender 4.0.2, headless)

Prinsip implementasi — tulis script per shot, jangan animasi manual:

- Ambil pose bone lewat `armature.pose.bones["<nama>"]`; set
  `rotation_mode = 'XYZ'` (atau quaternion konsisten) sebelum keyframe.
- Keyframe: `pb.keyframe_insert("rotation_euler", frame=f)` dan untuk root
  `pb.keyframe_insert("location", frame=f)`.
- Atur interpolasi lewat F-curve (API 4.0):
  `for fc in action.fcurves: for kp in fc.keyframe_points:
  kp.interpolation = 'BEZIER'; kp.handle_left_type = kp.handle_right_type
  = 'AUTO_CLAMPED'`.
- Idle prosedural: loop frame, offset = `A * sin(2π (f / periode) + fase)`,
  tambahkan ke nilai dasar pose, keyframe tiap 5–10 frame.
- Overlap: keyframe bone anak digeser +2–3 frame dari bone induk untuk
  gerakan yang sama.
- Selalu keyframe **semua** bone yang relevan di pose kunci pertama shot,
  supaya pose shot sebelumnya tidak bocor masuk (pelajaran Episode 01:
  pose duduk yang nyangkut karena action kosong tidak mereset pose).
- Render per shot sebagai PNG sequence; verifikasi shot dengan menonton
  potongan hasil render sebelum render semua shot (cek kekakuan di 1 shot
  dulu, baru lanjut — jangan render 2.000 frame baru sadar kaku).

## 9. Checklist anti-kaku (sebelum render final)

- [ ] Tidak ada karakter diam total >12 frame (selain freeze disengaja).
- [ ] Semua tokoh di layar punya idle (napas, ayun lengan, kedip), fase beda.
- [ ] Kamera bergerak di semua shot (minimal drift pelan).
- [ ] Jalan = walk cycle penuh (kaki, ayun lengan berlawanan, bobbing),
      tidak ada foot sliding / meluncur.
- [ ] Mulut bergerak saat bicara; pendengar bereaksi.
- [ ] Gesture ada di kata bertekanan; Adam hemat, Reno heboh.
- [ ] Anticipation sebelum aksi besar; settle setelah berhenti.
- [ ] Interpolasi BEZIER di gerakan organik; tidak ada LINEAR/CONSTANT
      yang tertinggal di render final.
- [ ] Satu shot contoh sudah ditonton dan terasa hidup sebelum render semua.

## 10. Yang tidak boleh

- Pose library ditempel diam selama satu shot penuh (itu Episode 01).
- Keyframe scale di bone anggota badan.
- Semua tokoh idle sinkron dengan fase sama.
- Kamera diam total satu shot penuh tanpa alasan cerita.
- Mengorbankan polish demi cepat render — polish-lah bedanya.
