# QC EP01 v3.4 — Direction, Audio, Interaction

Status: **HOLD, belum publikasi, belum EP02.** Menunggu approval CEO.
Voice pending approval.

## Bukti render Remotion aktual
- Composition `AEY-CH01-EP01-V3`, native 1080×1920, 30 fps.
- Full episode: 2.250 frame, 75,008 dtk format, H.264, AAC 48 kHz
  stereo, 41.984.049 byte. Render akhir 57 menit 14 detik concurrency 3
  (attempt pertama terkena SIGTERM tanpa output, diulang penuh).
- Preview wake frame 390–539: 150 frame, 5,013 dtk, 2.548.978 byte,
  render 3 menit 53 detik.
- Blackdetect/freeze full: tidak ada segmen hitam ≥0,5 dtk atau
  freeze ≥2 dtk. Volume mean −19,7 dB, max −1,2 dB, tidak clipping.
- `npm test`, `node tools/test-revision.mjs`, `npm run typecheck`,
  `node tools/contact/check-contact.mjs`: semua PASS.

## Audio terukur (RMS dBFS per segmen)
Segmen: 0–5 / 5–11 / 11–17 / 17–24 / 24–35,5 / 35,5–43 / 43–54 /
54–63,3 / 63,3–70 / 70–75 dtk.
- Musik v3.4: −25,68 / −27,12 / −23,40 / −22,92 / −24,47 / −24,83 /
  −22,82 / −22,47 / −23,36 / −20,65.
- Musik v3.3: −61,05 / −71,92 / −38,43 / −39,76 / −41,49 / −41,42 /
  −38,37 / −39,10 / −40,71 / −46,52.
- Mix v3.4: −18,23 / −19,03 / −21,82 / −20,96 / −19,36 / −20,65 /
  −20,45 / −19,02 / −19,98 / −17,91.
- Musik non-dialog −21,84 dBFS; saat dialog musik −29,68 vs voice
  −18,60 → voice 11,08 dB di atas musik. Ducking maks −7,5 dB,
  lookahead 120 ms. Mix peak −1,15 dBFS, true peak −1,15 dBTP,
  0 clipping. LUFS integrated −17,39 (v3.3 −21,95), LRA 4,5 LU.
- Stem menjumlah eksak ke mix (residu −96,2 dBFS); layer menjumlah
  eksak ke music; deterministik seed 20261207.
- Batas: LUFS belum −16..−14; mencapainya butuh limiter jauh lebih
  berat yang menutupi dialog (terbukti di iterasi). Piano/strings
  sintesis aditif, bukan sampel; belum audisi manusia.

## Kontak/interaksi terukur
- Wake kontinu 117 frame tanpa swap view (sebelumnya swap seated→front
  lonjakan 41,9°). Delta sendi maks 16,8°/frame, root maks 0,019 m/frame.
- Hip gap duduk [−0,036, −0,016] m terhadap duvet, error anchor tangan
  maks 0,034 m, sole tidak pernah di bawah lantai (min +0,006 m),
  sole plant maks +0,021 m, IK error ~2e-13, bobot transfer berjumlah 1,0000.
- Seluruh episode: sole clearance min +0,006…+0,017 m semua shot;
  wide/neighbor di sidewalk 0,12, exit step-down porch→sidewalk,
  run sidewalk→road; swap walkcall/exit lewat threequarter tertutup
  blink 0,74–0,95. Checker 2.250 frame: PASS, 0 failure, 0 warning.
- Wardrobe: master tidak diubah; jas terbuka di atas pakaian tidur,
  dirapikan saat berdiri, outfit sama dengan hook pagi yang sama.
  Tidak ada aset pakaian tidur terpisah.
- Batas: billboard 2.5D — kontak eksak di bidang billboard, bukan 3D
  sejati; gait chibi tetap scurry (walk 34,8°, run 61,9°/frame);
  ekspresi side view neutral, emosi dibawa kelopak/head/torso/gaze.

## QC visual frame aktual
Contact sheet dari MP4 final diperiksa: hook terbaca, alarm 06.42,
wake empat fase terbaca (recline/duduk menumpu/lean berdiri/berdiri),
food steam, TV LANGSUNG + ticker tidak bocor ke HUD, phone Raka
memanggil, exit/wide/neighbor/run/driver kontak kaki-objek masuk akal,
kabin kursi kosong + steering/dashboard terbaca, caption KURSI
PENGEMUDI KOSONG dan BERSAMBUNG tidak menutup bukti. Kamera/lingkungan
v3.3 dipertahankan, rack focus kini mengikuti timing authored.

## Skor jujur
- Storytelling/hook: 17/20
- Acting: 13/15 (wake kontinu, eye-lead, blink-covered expression)
- Camera/composition: 14/15 (rack focus authored kini nyata)
- Environment/assets: 8/10
- Animation naturalness: 8/10 (kontak/IK terukur, gait masih scurry)
- Story consistency: 10/10
- Dialogue/audio: 8/10 (soundtrack adaptif terukur; voice pending,
  viseme bukan forced alignment, LUFS −17,39)
- VFX/typography: 4/5
- Technical: 5/5
- **Total: 87/100** (v3.3: 83/100), masih di bawah threshold
  publikasi 90/100. Pilot untuk approval CEO, bukan siap publikasi.

## Batas tersisa
- Low-poly stylized, Adam billboard SVG 2.5D, glass/refleksi prosedural.
- Sintesis piano/strings terbatas realisme akustik; belum audisi manusia.
- Voice pending approval; lip-sync belum forced phoneme alignment.
- LUFS −17,39; keputusan CEO bila ingin kompresi lebih berat.
