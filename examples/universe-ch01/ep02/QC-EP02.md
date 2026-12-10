# QC EP02 "Kota Tanpa Manusia" — 89/100

Lulus gate: >87 (standar minimum EP01 v3.4), di bawah target 90. Skor jujur, tidak dibulatkan.

## Rubrik Bible
| Aspek | EP02 | EP01 v3.4 |
|---|---|---|
| Storytelling/hook | 18/20 | 17/20 |
| Acting | 13/15 | 13/15 |
| Camera/composition | 14/15 | 14/15 |
| Environment/assets | 9/10 | 8/10 |
| Animation naturalness | 8/10 | 8/10 |
| Story consistency | 10/10 | 10/10 |
| Dialogue/audio | 9/10 | 8/10 |
| VFX/typography | 4/5 | 4/5 |
| Technical | 4/5 | 5/5 |
| Total | 89/100 | 87/100 |

Alasan: hook dari kursi pengemudi + pintu dibuka langsung bukti; skala kota terungkap crane; dua panggilan gagal menaikkan taruhan; cliffhanger nomor sendiri bersih tanpa membocorkan isi pesan. Technical turun 1 karena kota tanpa baked shadow atlas (numba tidak tersedia di VM).

## Upgrade konkret vs EP01 v3.4
1. Skala kota hidup: persimpangan Arunika, pertokoan dua sisi, menara, zebra crossing 4 lengan, kendaraan berhenti beragam, 4 lampu lalu lintas siklus 14 detik berganti warna (klik relay di foley).
2. Interaksi pintu + evidence insert: pintu pengemudi dinamis dibuka 0,9–2,1 dtk dari hook kabin, kopi beruap di atap, kunci tergantung berkilau, tas belanja ditinggalkan.
3. Acting reaksi berlapis/eye-lead per beat: periksa mobil, pindai jalan, telepon Raka lalu 112, getar ponsel, reaksi final; insert ponsel tiga kali.
4. Audio foley kota kosong: angin tanpa burung, mesin idle, langkah aspal, DTMF/ringback/no-answer, getar ponsel; motif D–F–A–E EP01 dikembangkan (inversi + ostinato lampu lalu lintas), musik berhenti saat notifikasi.

## Verifikasi teknis (MP4 aktual)
- ffprobe: H.264 1080x1920 30/1fps 2250 frame 75,000 dtk; AAC 48kHz stereo 75,008 dtk; format 75,008 dtk; 45.045.216 byte.
- blackdetect 0,5 dtk + freezedetect 2 dtk: tidak ada segmen.
- volumedetect mean −19,2 dB, max −1,1 dB. Loudnorm MP4: −17,16 LUFS, true peak −1,09 dBTP, LRA 3,50 LU (EP01: −17,39 LUFS).
- Audio stems: musik non-dialog −20,10 dBFS RMS; voice 9,91 dB di atas musik saat dialog (duck maks −9 dB); mix segmen −17,4 s.d. −21,5 dBFS RMS; hening notifikasi musik −55,13 dBFS RMS; stem-sum residual −95,93 dBFS; tanpa clipping.
- Contact checker 2250 frame: PASS (sole clearance min ~0,008–0,017 m, gait IK error 2,3e-13, tanpa view swap).
- npm test PASS; typecheck PASS.
- Identity gate PASS: rambut hitam belah tengah, wajah, jas lab, badge ADAM, emblem A, proporsi sama dengan master EP01 (identity-check.png).
- Canon: dialog wajib Bible ada; jam pasif 03.17, HP 06.47–06.49; isi pesan tidak terbaca; belum ada ECHO/Raka fisik/glitch.

## Riwayat render jujur
Attempt1 mati runtime restart frame 1341. Attempt2 selesai 21.20 WITA tetapi DITOLAK QC: shot 04 kamera di dalam toko (dinding kosong 11,5–15 dtk) — cacat fatal. Kamera diperbaiki ke koridor jalan, still frame 405 diverifikasi. Attempt3 mati runtime restart frame 1621. Attempt4 lokal selesai exit 0 dan dipakai final. Render Kaggle CPU paralel v5 dengan fix yang sama tidak selesai lebih dulu; cancel via API ditolak permission, sesi SaveAndRunAll berakhir sendiri, GPU quota tetap 0s terpakai.

## Batas jujur
- Karakter billboard SVG 2.5D; gait chibi masih scurry (joint delta ~53–57°/frame saat jalan).
- Viseme dari teks+durasi aktual berbobot karakter, bukan forced phoneme alignment.
- Piano/strings sintesis aditif, bukan sampel; rasio voice/musik 9,91 dB sedikit di bawah ~11 dB EP01.
- Kota tanpa baked shadow atlas; foreground jalan gelap besar di beberapa shot; Adam kecil di akhir crane/sekota (dialog dimulai saat masih besar + intercut medium).
- Caption "PENGIRIM: NOMOR SENDIRI" dekat tepi bawah ponsel, masih terbaca.
- Belum ada audisi manusia; penilaian dari pengukuran + frame.

## Caption publikasi siap pakai
Sekota kosong. Lampu lalu lintas masih kerja, kopi masih hangat, tapi nggak ada satu pun manusia. Terus HP Adam bergetar... pengirimnya nomor dia sendiri. 😨

EP02 "Kota Tanpa Manusia" — AEYDAM Universe Chapter 01. Menurutmu, siapa yang ngirim pesan itu? Komen tebakanmu 👇

#AEYDAMUniverse #KotaTanpaManusia #AnimasiIndonesia #CeritaMisteri #Shorts #fyp
