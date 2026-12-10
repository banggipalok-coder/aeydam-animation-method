# EP01 v3.4 — Adaptive Cinematic Soundtrack + Foley

Pengganti total lapisan musik/ambience v3.3 yang hampir tak terdengar
(musik 0–5 dtk −61,0 dBFS RMS; 5–11 dtk −71,9 dBFS). Seluruh musik dan
foley adalah **sintesis orisinal** (osilator + noise terfilter, seed tetap):
tidak ada sampel, tidak ada musik berhak cipta, tidak ada adaptasi karya lain.
Dialog ElevenLabs existing **tidak diganti** (voice masih pending approval).

## Output (75,000 dtk, 48 kHz, stereo, PCM16)

| File | Isi |
|---|---|
| `public/audio/mix.wav` | Mix final (= `audio/stems/mix.wav`, md5 identik) |
| `audio/stems/voice.wav` | Dialog existing + kompresor voice lembut + kurva master |
| `audio/stems/music.wav` | Musik ter-ducking (= piano + strings + drone-riser-impact) |
| `audio/stems/piano.wav` / `strings.wav` / `drone-riser-impact.wav` | Layer musik terpisah |
| `audio/stems/ambience-foley.wav` | Ambience + foley sinkron cerita |

Stem menjumlah eksak ke mix (residu RMS −96,2 dBFS = kuantisasi 16-bit);
layer musik menjumlah eksak ke stem music. Build deterministik: dua run
berurutan menghasilkan md5 identik untuk semua stem.

Voice direkonstruksi dari `audio/dialogue/*.mp3` pada timing persis
`src/dialogue.mjs` dengan gain +2,958 dB — terbukti sama dengan stem voice
v3.3 asli (residu −96,5 dBFS), sehingga build idempoten dan tidak pernah
menggerus stem voice hasil run sebelumnya.

## Cue sheet emosi (motif orisinal D minor: D–F–A–E)

| Detik | Shot | Emosi | Arah musik |
|---|---|---|---|
| 0–5 | 01A/B | tenang → penasaran | Piano Dm(add9) sparse, strings hangat, burung + angin pagi |
| 5–11 | 02 | bingung | Motif piano bertanya A–F–E–D di atas Bb maj7, strings swell |
| 11–17 | 03A/B | terbangun/ganjil | Alarm foley, piano berhenti, drone D rendah, strings minor + Eb disonan tipis |
| 17–24 | 04 | penasaran, rumah kosong | Piano sparse Gm, drone tipis, langkah kayu, room tone |
| 24–35,5 | 05A–C | misterius | Eb maj7 → Gm (warna asing), steam/clink, TV murmur, motif tak selesai |
| 35,5–43 | 06/07 | cemas (telepon) | Drone A berdenyut, dial + ringback + no-answer, riser kecil |
| 43–54 | 08/09 | keluar, kota kosong | Arpeggio piano naik, strings Dm/Bb, angin; burung terakhir 47,6 dtk lalu hilang |
| 54–63,3 | 09B/10A | tegang → lari | Ostinato piano makin rapat (58–63,3), drone denyut, riser, langkah lari |
| 63,3–70 | 10B/11A | suspense mobil | Drone rendah berdenyut, mesin idle mendekat, nada dominan C# |
| 70–75 | 11B | cliffhanger | Dialog, lalu impact 71,55 + engine rev + riser cut, nada E tak selesai |

Harmoni berputar Dm(add9) → Bb maj7 → Gm → Eb maj7 → A7; ketegangan naik
lewat kepadatan ostinato, denyut drone, riser, dan gain section adaptif
(section padat/akhir di-trim agar RMS segmen tetap terkendali).

## Foley sinkron cerita

Alarm 11,15 (4 beep) + klik mati 12,95; kasur berderit 13,25, selimut,
kaki ke lantai 14,65/15,15, pintu kamar 16,15; langkah kayu rumah
17,8–23,35 (berhenti saat memanggil); steam makanan 24,4, clink piring
25,8, kursi 28,6; TV murmur tak-inteligibel + hum 31,55–35,5; telepon:
angkat 35,85, DTMF 36,25, ringback 37,85/38,75, beep no-answer
41,95/42,45, tutup 42,95; pintu keluar 43,15, langkah jalan, burung
terakhir 47,6 lalu kota kosong (angin saja); langkah lari mengakselerasi
58,15–63,15 + noise pakaian/napas; mesin mobil idle sejak 63,45 makin
dekat, langkah kerikil, hum lampu 66+, gagang pintu 69,35, rev
71,70–73,6 lalu cut, tick listrik terakhir 74,45.

## Ducking + master

- **Sidechain ducking** dari envelope voice (blok 10 ms, lookahead 120 ms,
  attack ~60 ms, release ~450 ms, maks −7,5 dB pada musik; ambience-foley
  −45% dari nilai dB itu). Jendela dialog dari `src/dialogue.mjs` menahan
  ducking di jeda pendek dalam kalimat. Musik naik lagi di jeda dan
  cliffhanger.
- Kompresor voice lembut (threshold −28 dBFS, rasio 4:1, maks GR −8,0 dB,
  window 10 ms) karena voice adalah sumber crest factor terbesar; musik dan
  foley tidak dikompres agar dinamikanya utuh.
- Master gain +15,5 dB (iterasi ke target LUFS, dibatasi) + limiter
  lookahead ceiling −1,15 dBFS (maks GR −7,2 dB sesaat). Kurva gain master
  yang sama diterapkan ke semua stem.

## Pengukuran (RMS dBFS per segmen)

| Segmen | Musik v3.3 | Musik v3.4 | Mix v3.3 | Mix v3.4 |
|---|---|---|---|---|
| 0–5 | −61,05 | −25,68 | −25,42 | −18,23 |
| 5–11 | −71,92 | −27,12 | −23,60 | −19,03 |
| 11–17 | −38,43 | −23,40 | −35,72 | −21,82 |
| 17–24 | −39,76 | −22,92 | −27,68 | −20,96 |
| 24–35,5 | −41,49 | −24,47 | −25,41 | −19,36 |
| 35,5–43 | −41,42 | −24,83 | −26,22 | −20,65 |
| 43–54 | −38,37 | −22,82 | −29,44 | −20,45 |
| 54–63,3 | −39,10 | −22,47 | −26,99 | −19,02 |
| 63,3–70 | −40,71 | −23,36 | −26,60 | −19,98 |
| 70–75 | −46,52 | −20,65 | −26,41 | −17,91 |

- Musik non-dialog RMS **−21,84 dBFS** (target kira-kira −28..−22; 0,16 dB
  di atas batas atas, segmen cliffhanger 70–75 sengaja paling keras).
- Saat dialog: musik RMS −29,68 vs voice RMS −18,60 → **voice 11,08 dB di
  atas musik**; dialog tetap jelas, musik tetap terdengar di bawahnya.
- Mix peak **−1,15 dBFS**, true peak −1,15 dBTP (ffmpeg loudnorm),
  0 sampel clipping.
- LUFS integrated **−17,39 LUFS** (ffmpeg loudnorm; estimate internal
  −17,32), LRA 4,5 LU. v3.3: −21,95 LUFS.
- Ambience-foley RMS segmen −35,36..−24,81 dBFS; kejadian kunci: alarm
  −27,34, dial telepon −27,41, TV murmur −32,86, langkah lari −23,88,
  idle mobil 66–69,5 dtk −23,95 (RMS jendela kejadian).

### Batas jujur LUFS

Target −16..−14 LUFS **tidak tercapai** (−17,39). Bukti tradeoff dari
iterasi build: −16,67 LUFS hanya tercapai dengan limiter maks GR −14,1 dB,
LRA 2,1 LU, rasio voice/musik turun ke 8,5 dB dan musik non-dialog naik ke
−19,0 dBFS (menutupi dialog). Dipilih dinamika sehat + dialog jelas
daripada loudness. Menaikkan ke −16 LUFS secara bersih butuh keputusan
CEO menerima kompresi jauh lebih berat, atau voice final dengan crest
factor lebih rendah.

Batas lain: piano/strings adalah sintesis aditif, bukan sampel — karakter
sinematiknya ada, realisme instrumen akustiknya terbatas. Belum ada audisi
manusia pada mix ini; penilaian di atas berbasis pengukuran. Voice tetap
pending dan tidak diganti/dibeli.

## Engine reusable (untuk What If / episode berikutnya)

`tools/audio/` (Python + numpy + ffmpeg untuk decode MP3):

- `synth.py` — primitif deterministik: `piano_note`, `string_pad`, `drone`,
  `riser`, `impact`, `wind`, `bird`, `footstep`, `creak`, `dtmf`,
  `tv_murmur`, `car_engine`, filter FFT zero-phase, pan, gain curve.
- `cue_sheet.py` — data cue emosi per shot, jadwal piano/strings/drone,
  jendela + file dialog. Episode baru: salin struktur ini, ganti emosi,
  harmoni, dan jadwal; teknik ducking/master tidak berubah.
- `measure.py` — RMS segmen, peak, LUFS K-weighted gated (terkalibrasi:
  sine 1 kHz −20 dBFS → −19,99 vs ffmpeg −20,05).
- `build_ep01_v34.py` — orkestrasi: aransemen foley, ducking sidechain,
  kompresor voice, master + limiter, tulis stem, `measurements.json`.
- `baseline_v33.json` — RMS v3.3 sebelum stem ditimpa (untuk perbandingan).

Regenerasi:

```bash
python3 tools/audio/build_ep01_v34.py   # ±25 dtk, deterministik (seed 20261207)
ffmpeg -hide_banner -i audio/stems/mix.wav -af loudnorm=print_format=json -f null -
```
