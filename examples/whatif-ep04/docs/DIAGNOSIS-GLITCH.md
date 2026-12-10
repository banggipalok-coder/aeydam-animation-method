# Diagnosis glitch EP04 v1 — audit 17 scene dari MP4 aktual

Sumber: `out/EP04-v1-glitch.mp4` (2.028 frame terbaca, 1080×1920 30fps).
Metode: frame-diff seluruh frame (skala 270×480, `tools/frame-diff.py`,
data `qc/glitch-diagnosis/frame-diffs-v1.npy`), strip 6 frame per scene
(`qc/glitch-diagnosis/allshots-strip-1/2.png`), strip rapat di titik spike,
dan pembacaan kode gerak. Adam benar: glitch + anomali hampir di semua scene.

## Akar masalah utama

1. **Merge chunk menyisipkan frame beku + drift sinkron (semua scene).**
   Workflow lama: concat demuxer lalu `-vf fps=30`. Tiap chunk MP4 membawa
   timestamp mulai sesuai frame globalnya, sehingga di batas chunk ada celah
   timestamp yang diisi filter fps dengan menduplikasi frame. Bukti: cut
   scene di MP4 bergeser dari timeline dan geserannya membesar —
   batas 95→96, 199→201, 330→332, 420→423, 451→454, 581→584, 676→680,
   766→770, 818→822, 950→955, 1030→1035, 1110→1115, 1213→1219,
   1389→1395, 1656→1664, 1899→1907. Di akhir video gambar tertinggal
   ±8 frame dari VO/subtitle, total frame 2.028 bukan 2.030, dan tiap batas
   chunk (±tiap 102 frame) ada frame beku sesaat = rasa "nge-glitch".
2. **Gestur = pose diam + osilasi sine identik berulang (semua karakter).**
   `pulse()` sebenarnya ramp naik yang berhenti di 1 pada u=0,38; sesudah
   itu pose terkunci dan satu-satunya gerak adalah sine waktu global:
   wave sin(7t) amplitudo 15°, cta sin(4,2t), explain sin(3,4t),
   flex pump sin(3,2t), protect squeeze sin(2,8t), window push sin(2,6t),
   touchCheek sin(2,6t), point jab sin(3,8t). Siklus yang sama persis
   berulang sepanjang shot dan sama antar-karakter (hanya beda fase) —
   persis keluhan Adam "gerakan-gerakan yang sama".
3. **Snap transisi aksi gym-bulking.** Dimas berganti `flex`→`protect` dan
   ekspresi excited→worried seketika pada u=0,35, padahal pose protect
   memakai `lag=pulse(u,0,15,0,52)` yang pada u=0,35 sudah 0,57 — lengan
   melompat ±57% perjalanan pose dalam 1 frame.
4. **Cache gambar SVG bisa tabrakan.** Kunci cache hanya
   `panjang + 64 char pertama + 64 char terakhir`; dua pose berbeda dengan
   panjang dan ujung sama memakai gambar pose lain = pose teleport acak.
   Cache juga dibersihkan mendadak saat >240 entri.
5. **Grain acak per frame + handheld cepat.** 420 titik grain seeded per
   frame berubah total tiap frame (flicker), shake kamera sin(3,17t).
6. **Swarm/nyamuk jitter.** Wobble swarm sin(5,31t)/sin(3,73t), kepak sayap
   13 Hz (aliasing di 30fps), ayun kaki sin(7,5t), heading dari selisih
   posisi 0,04 dtk yang berisik.
7. **Gait tak sinkron tanah.** Nara chase: titik aktor bergerak `ease(u)`
   (kecepatan naik-turun) sementara siklus lari konstan = kaki meluncur.
   Raka klinik `present` sambil titiknya meluncur 0,34 m = melayang.
   Raka treadmill berjalan di tempat tanpa belt terbaca bergerak.
8. **Kontinuitas antar-shot putus.** cheekSwell reset 1,0→0,35 di cut
   wajah-mirror→wajah-close; belly 0,52→0,40 di perut-swarm→perut-scale.
9. **Kedip segitiga tajam** periode tetap 3,7 dtk sama untuk semua aktor.

## Anomali per scene (frame-diff dalam shot, di luar cut/whip-pan)

| Scene | mean/med/p95/max diff | Temuan |
|---|---|---|
| hook-macro 0–95 | 1,37/1,33/2,00/2,26 | Pose reveal sine; nyamuk hero kecil di lantai, Adam dominan |
| hook-adam 95–199 | 1,37/1,06/3,34/4,38 @157 | Slap lalu pose sisa sine; spike tengah shot |
| kamar-wide 199–330 | 1,49/1,38/3,13/4,18 @235 | Window push sine berulang, lengan naik-turun identik |
| kamar-window 330–420 | 1,56/1,23/3,52/8,36 @395 | Spike besar; back-view lengan push sine |
| mosquito-pov 420–451 | 4,01/3,94/5,11/5,48 | Kamera POV + flap aliasing, gerak kasar |
| klinik-wide 451–581 | 2,51/2,12/5,33/14,65 @481 | Spike @481/493/500/556; Raka meluncur, point sine |
| klinik-vip 581–676 | 2,23/1,90/5,33/11,13 @608 | Spike @608/658; wave 7 rad/dtk berulang |
| perut-swarm 676–766 | 4,23/4,34/4,99/8,37 @716 | Swarm jitter menutupi perut/tangan |
| perut-scale 766–818 | 2,14/2,12/3,30/3,60 | Wobble sine; belly reset dari shot sebelumnya |
| wajah-mirror 818–950 | 2,73/1,98/8,66/16,80 @871 | Spike beruntun @871–936; segitiga cahaya diagonal besar; refleksi terpotong meja tampak melayang |
| wajah-close 950–1030 | 1,93/1,12/5,69/15,82 @973 | Spike @973/980/985; cheek reset; touchCheek sine |
| gym-diet 1030–1110 | 2,94/3,08/3,96/5,92 @1069 | Chase kaki meluncur, Nara menembus kerumunan, explain/flex sine |
| gym-bulking 1110–1213 | 3,76/3,78/5,28/7,60 @1168 | Snap flex→protect u=0,35; pump/squeeze sine; point sine |
| micro-zoom 1213–1389 | 1,72/1,75/2,33/5,79 @1356 | Label bertumpuk kiri; autokorelasi diff lag 12 frame 0,43 (siklus berulang) |
| micro-fat 1389–1656 | 1,07/1,05/1,31/4,60 @1512 | Hampir statis 8,9 dtk, label sama, denyut sine |
| kota-wide 1656–1899 | 1,91/1,69/2,57/43,14 @1664* | *cut bergeser 8 frame; chase/protect/point sine |
| closing-cta 1899–2028 | 3,42/3,40/4,65/30,64 @1907* | *cut bergeser 8 frame; cta/wave/flex sine bersamaan |

Spike di dalam shot yang bukan cue subtitle (mis. klinik @481, vip @608,
mirror @878–936) konsisten dengan tabrakan cache SVG + pose sine amplitudo
besar + frame beku batas chunk.

## Perbaikan yang diterapkan (v2)

- Merge: renumber timestamp `setpts=N/(30*TB)`, tanpa filter fps, trim
  tepat 2.030 frame — tidak ada frame sisipan, drift nol.
- Sistem pose: urutan key-pose per aksi diinterpolasi smoothstep sepanjang
  shot (pose terus berkembang, tidak ada siklus identik), osilasi sine
  besar dihapus, napas dua frekuensi tak-sepadan amplitudo kecil, kedip
  cosine halus periode bervariasi per aktor, overshoot ber-envelope halus.
- Transisi flex→protect di-blend 0,30–0,48 u; ekspresi berganti di tengah
  blend. Kontinuitas cheek/belly antar-shot disambung.
- Cache SVG: hash FNV seluruh string.
- Grain statis (seed tetap), shake lebih lambat/kecil, whip-pan tanpa
  streak acak.
- Swarm wobble frekuensi rendah, kepak 9 Hz + ghost, ayun kaki lambat.
- Chase bergerak hampir-linear sinkron gait; Raka klinik diam di titik;
  raket mengikuti gerak lambat.
- Segitiga cahaya mirror dilembutkan, kilau cermin dikurangi.
