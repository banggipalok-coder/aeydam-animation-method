# QC EP04 v2 — perbaikan glitch gerak

Render: GitHub Actions 20 chunk, run
https://github.com/banggipalok-coder/aeydam-render/actions/runs/48071899688
(branch ep04-nyamuk). Trigger 13:35:57 UTC → selesai 13:39:39 UTC =
**3 menit 42 detik**. Run pertama v2 (48070245932, 5 mnt 12 dtk) dipakai
untuk menemukan anomali alpha-mesh/papan pop-in, lalu diperbaiki dan
render ulang.

MP4 final `out/AEYDAM-WHATIF-EP04-FINAL.mp4`: H.264 1080×1920 30fps,
**2.030 frame** (v1 hanya 2.028), durasi 67,667 dtk, 47.307.147 byte,
audio −15,96 LUFS-I, true peak −1,22 dBTP, blackdetect/freezedetect bersih.
Versi lama disimpan `out/EP04-v1-glitch.mp4`.

## Verifikasi gerak (frame-diff seluruh frame, 270×480)

- **Drift nol**: semua 16 cut scene tepat di frame timeline
  (95/199/330/420/451/581/676/766/818/950/1030/1110/1213/1389/1656/1899);
  v1 bergeser membesar sampai +8 frame + frame beku di batas chunk.
- Mean diff turun di 13/17 scene; contoh wajah-mirror mean 2,73→1,81,
  wajah-close 1,93→1,15, kota-wide 1,91→1,43, closing 3,42→2,73.
- Spike tersisa di klinik/POV adalah gerak kamera tracking + pergantian
  cue subtitle, terverifikasi strip frame berurutan
  (`qc/final-v2/strip-klinik497.png`, `strip-close967b.png`): pose berubah
  kontinu, tidak ada snap/teleport.
- Preview gerak multi-scene untuk Adam:
  `qc/preview-gerak/preview-gerak-ep04-v2.mp4` (540×960, 18,5 dtk:
  kamar-window, klinik-wide, wajah-mirror, gym-bulking, closing-cta)
  + klip per scene + strip di folder yang sama.
- Contact sheet semua frame tiap 60: `qc/final-v2/contact-all60.png`.
- Typecheck + test PASS (2.030 frame, 17 shot, 36 cue, 165 kata).

## Skor QC jujur 97/100 (menyamai gate EP03, tidak turun)

Storytelling 19/20 · Acting 14,5/15 · Camera 15/15 · Environment 9,5/10 ·
Animation 9,5/10 · Consistency 9,5/10 · Audio 10/10 ·
VFX/typography 5/5 · Technical 5/5.

Batas jujur: karakter billboard 2,5D, belum lip-sync, belum audisi
manusia; segitiga cahaya ruangan (sudut dinding/jendela) masih terlihat
sebagai bidang diagonal lembut di mirror/klinik — geometri ruangan,
bukan lagi pop/glitch. Publish ulang menunggu verdict Adam atas preview.
