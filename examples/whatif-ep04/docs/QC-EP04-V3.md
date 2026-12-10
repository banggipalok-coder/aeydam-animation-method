# QC EP04 v3 — jujur, skor lama tidak dibela

Render GitHub Actions 20 chunk run 48084103125 (branch ep04-nyamuk):
trigger 14:39:57 UTC → selesai ±14:43:11 UTC = **3 menit 14 detik**.
MP4 final: H.264 1080×1920 30fps, **2.030 frame**, 67,667 dtk,
42.192.609 byte, −15,96 LUFS-I, true peak −1,22 dBTP,
blackdetect/freezedetect bersih, npm test + typecheck PASS.

## Gerak terukur (frame-diff band tengah, semua 2.030 frame)

| Scene | v2 mean/max | v3 mean/max | spike>6 non-cut v3 |
|---|---|---|---|
| hook-macro | 1,96/5,40 | 1,17/1,77 | 0 |
| hook-adam | 1,38/4,44 | 0,93/1,65 | 0 |
| kamar-wide | 1,82/5,04 | 1,23/5,11 | 0 |
| kamar-window | 1,43/7,72 | 0,83/1,13 | 0 |
| mosquito-pov | 7,49/37,74 | 2,60/3,42 | 0 |
| klinik-wide | 3,97/23,53 | 1,98/2,64 | 0 |
| klinik-vip | 3,72/21,57 | 1,64/3,58 | 0 |
| perut-swarm | 5,18/9,51 | 3,24/5,65 | 0 |
| perut-scale | 3,85/9,74 | 2,13/2,69 | 0 |
| wajah-mirror | 2,63/13,31 | 1,19/2,34 | 0 |
| wajah-close | 1,76/15,48 | 0,87/1,47 | 0 |
| gym-diet | 4,16/8,14 | 3,53/6,04 | 1 (f1095, gerak chase+swarm) |
| gym-bulking | 5,48/9,61 | 2,59/4,66 | 0 |
| micro-zoom | 3,05/7,89 | 1,98/2,61 | 0 |
| micro-fat | 1,69/8,07 | 1,44/2,02 | 0 |
| kota-wide | 2,17/10,05 | 1,62/2,05 | 0 |
| closing-cta | 3,82/11,85 | 2,03/2,59 | 0 |

24 snap d_mid>6 v2 → 1 transisi 6,04 di v3 (bukan snap framing,
tetangga sebanding). Flash 2 frame, dolly melangkah, snap
flex→protect, priceTag teleport, fade-dip: hilang terukur.

## Skor jujur 92/100 (bukan 97)

Storytelling 19/20 · Acting 13,5/15 · Camera 13,5/15 ·
Environment 9/10 · Animation 8,5/10 · Consistency 9/10 ·
Audio 9,5/10 · VFX/typography 4,5/5 · Technical 4,5/5 = **92**.

Batas tersisa: billboard 2,5D, belum lip-sync, belum audisi manusia,
pil harga kecil, gerak chase/swarm gym-diet masih tercepat.
Keputusan publish = verdict Adam atas preview full, bukan skor ini.
