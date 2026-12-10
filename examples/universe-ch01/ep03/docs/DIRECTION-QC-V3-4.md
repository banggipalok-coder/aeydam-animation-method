# Direction + QC v3.4 — sistem reusable

Konteks: v3.3 kamera/kota/kendaraan membaik; penyutradaraan, musik, acting,
dan interaksi belum memuaskan. v3.4 **tidak mengubah geometri/kamera scene**
(`scene.mjs` utuh) — direction diperkuat lewat jalur renderer yang sudah ada
(`src/render.mjs`, `src/hud.mjs`) dan QC dibuat bisa diulang untuk episode
berikutnya, termasuk format *What If*.

## 1. Prinsip adaptive direction

1. **Satu bukti per shot.** Tiap shot menjawab satu pertanyaan visual
   (jam masih jalan? makanan masih hangat? TV menyala untuk siapa? ponsel
   tidak dijawab? kursi pengemudi kosong?). Efek, cahaya, dan fokus hanya
   boleh mengantar mata ke bukti itu.
2. **Fokus adalah kalimat.** Rack focus = "lihat ini sekarang". Timing rack
   ditulis di shot spec (`scene.mjs` `focus.rack`); renderer wajib
   mengikutinya, bukan menahan satu bidang statis.
3. **Senyap adalah beat.** Setelah dialog bukti, beri 0,5–1,5 detik tanpa
   tipografi/musik penuh agar penonton menyimpulkan sendiri. Penasaran
   lahir di jeda itu, bukan di sting.
4. **Tipografi tidak menutup bukti.** Kartu ending rendah, gradien hanya di
   sepertiga bawah, bukti tetap terlihat sampai frame akhir.
5. **Adaptif, bukan template kaku.** Beat roles tetap (hook → bukti →
   eskalasi → cliffhanger), tetapi t/shot/bukti menyesuaikan episode.
   Yang diwariskan adalah peran + gate, bukan angka detiknya.

## 2. Perubahan v3.4 (render.mjs / hud.mjs)

### Rack focus terarah (`render.mjs: focusFor`, `FOCUS_CAPS`)
`sceneAt()` sudah menghitung titik + jendela rack per shot, tetapi v3.3
mengabaikannya dan menahan bidang statis. Sekarang renderer mengikuti titik
dan timing authored — alarm 11.6–12.7 bed→jam, food 24.7–26.2, wake
window→Adam, wide 51.5–53.5 Adam→mobil, run 61.8–63.1, driver 64.6–65.8
Adam→jendela pengemudi, kabin 67.2–69.2 penumpang→pengemudi, ending
70.4–72.0 kursi→setir — dengan amount authored (0,65–0,90) diskala 0,78
dan di-cap per lingkungan (actor 0,60; wide 0,40; insert 0,55; kabin 0,58)
agar blur tidak melampaui level yang sudah di-QC di v3.3. Shot `focus:{actor:true,to,rack}` (wide/run/driver) di-blend
chest→target di renderer karena `focusAt` scene memprioritaskan aktor
sehingga rack-nya tidak pernah terjadi. Motion blur kini mengikuti titik rack. Insert ponsel: latar ruangan diblur sedikit lebih
kuat (0,42) karena handset adalah overlay tajam.

### Keterbacaan insert
- **Alarm**: pill latar lembut di belakang readout, separator `06.42`
  berkedip tiap 0,5 dtk — jam terbaca dan terasa masih menghitung.
- **Food**: pool cahaya hangat di piring + uap sedikit diperkuat; "masih
  hangat" terbaca sebelum dialog mengatakannya.
- **TV**: bug `LANGSUNG` berdenyut + jam siaran `06.43`, di dalam gate
  `textAlpha` yang sama dengan headline (tidak bocor ke HUD saat layar
  keluar frame), hanya bila quad cukup lebar.
- **Phone**: timer panggilan berjalan; redial Rumah→Raka crossfade + dip
  layar (terbaca sebagai panggilan kedua, bukan glitch); satu pulse merah
  lembut dari tombol akhiri saat gagal 38.35, lalu diam.

### Cliffhanger 66–75 (musik/SFX di tangan audio; visual di sini)
| Waktu | Beat visual |
|---|---|
| 66–70 | Establish kabin; pool cahaya hangat di kursi kosong; rack penumpang→pengemudi |
| 70–71.3 | Dialog "Mobilnya masih nyala…"; rack kursi→setir mulai 70.4 |
| 71.3–71.9 | Senyap; header HUD hilang (fade mulai 71.45); cluster breathing + telltale = mesin hidup; tepi frame menggelap, bukti tetap terang |
| 71.9 | Caption kecil `KURSI PENGEMUDI KOSONG` |
| 72.9–75 | `BERSAMBUNG...` naik rendah, letterspacing settle, rule tumbuh; gradien dari y=1220, bukti di atas tipografi sampai frame akhir |

Semua cue kabin di-depth-gate pada titik dunianya (kursi `[0.44,0.65,0.20]`,
setir `[0.44,0.92,-0.50]`, cluster `[0.44,0.84,-0.72]`) agar tidak mengecat
trim foreground. **Gate wajib:** titik telltale harus duduk di housing
cluster pada frame aktual; bila melayang, hapus titiknya dan simpan glow
breathing saja.

### HUD/subtitle
Layout v3.3 dipertahankan. Header fade lebih awal (71.45) agar detik
terakhir bersih; cue terakhir berakhir 71.3 sehingga subtitle tidak
terpotong; guard `t < 72.05` menjaga panel keluar dari zona kartu ending.
Tidak ada overlap baru: insert ponsel (y≈514–1406) vs panel subtitle
(pusat 1588), teks TV tetap di-gate dari zona pill.

### Ekspresi/acting — batas jujur
Ekspresi berasal dari rig lewat `actorSvg` (pose.expression di `scene.mjs`);
renderer tidak punya jalur ekspresi sendiri dan task ini melarang mengubah
motion/scene. Jadi v3.4 tidak mengubah acting — QC wajib menilai ekspresi
dari frame aktual (beat reaction/foodreact/phone-react/driver), dan
perbaikan acting adalah pekerjaan child motion, bukan renderer.

## 3. Contact QC

Setiap kontak karakter–objek dinilai dari frame aktual pada beat-nya
(`tools/qc/frame-plan.json`, 47 beat: hook pintu, alarm, wake 4 fase,
walkcall, food, TV, phone, exit, wide, neighbour, run, driver, cabin,
ending). Kategori: kaki–permukaan, tangan–objek, tubuh–furnitur,
objek–objek, bayangan kontak. Melayang/menembus/skating = gate penolakan.
Detail: `tools/qc/CHECKLIST.md`.

## 4. Alur QC reusable

```bash
node tools/qc/sample-frames.mjs <render.mp4> qc/<versi> --sheet
# nilai index.md per beat dari frame aktual -> isi report-template
```

- `tools/qc/frame-plan.json` — daftar beat + cek contact/direction/audio.
- `tools/qc/sample-frames.mjs` — ekstrak frame via ffmpeg/ffprobe, index
  JSON/MD, contact sheet opsional; beat di luar durasi = skipped terlapor.
- `tools/qc/CHECKLIST.md` — direction/contact/cliffhanger/audio + gate.
- `tools/qc/report-template.{md,json}` — skor per area, verdict, defect.

## 5. Adaptasi *What If* dan episode berikutnya

- Salin `frame-plan.json`, ganti t/shot/bukti; pertahankan peran beat:
  hook pertanyaan → bukti insert → reaksi → eskalasi → cliffhanger senyap.
- Insert baru wajib punya: satu bukti terbaca tanpa dialog, satu cue
  "masih hidup" (kedip/uap/timer/bug), dan beat kontak di frame plan.
- Cliffhanger *What If*: pertanyaan hipotesis digantung dengan pola yang
  sama — bukti terakhir ditahan, senyap, caption bukti, kartu rendah —
  tanpa menjawab hipotesisnya di episode yang sama.
- Rack focus: tulis `focus.from/to/rack` di shot spec; renderer mengikuti
  otomatis dengan cap aman. Jangan menaikkan cap tanpa QC frame aktual.
- Gate tidak berubah antar format (lihat CHECKLIST §5).

## 6. Batas v3.4

- Belum ada render penuh v3.4 dalam task ini; semua cue visual wajib
  diverifikasi dari frame aktual render berikutnya (terutama telltale
  cluster, pill alarm, bug TV, caption ending) sebelum diklaim berhasil.
- Musik/SFX/acting di luar file yang diizinkan di sini; dokumen ini hanya
  menetapkan beat visual yang harus disinkronkan audio/motion.
- Skor QC final dan keputusan publikasi bukan bagian task ini.
