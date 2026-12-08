# QC Checklist (Jujur)

QC mengukur shot utuh dari frame MP4 aktual — bukan kelengkapan
elemen, bukan preview, bukan skor yang dibulatkan ke target. Skor
wajib naik antar episode dan tidak boleh turun; di bawah gerbang =
revisi/render ulang, bukan publikasi. Cacat fatal menggagalkan episode
berapa pun skornya.

## Sebelum render penuh

- [ ] Identity gate lolos: still berdampingan master (rambut/belah
      tengah dulu).
- [ ] Stills/contact sheet shot kunci dinilai manusia; skala karakter
      terkunci tinggi dunia terbukti di still.
- [ ] Tes + typecheck lulus; registry canon/voice/kontinuitas valid.

## Frame aktual (semua frame, bukan hanya yang ditandai)

- [ ] Contact sheet dari MP4 final (mis. tiap 60 frame) + stills beat
      kunci diperiksa visual.
- [ ] **Tabel tinggi karakter (% tinggi frame) per shot** — tidak ada
      speaker-scale, tidak ada karakter raksasa/menyusut antar shot,
      rasio antar karakter di frame sama masuk akal.
- [ ] Tidak ada overlay tempelan: skyline/panel/zebra slab melayang,
      insert canvas datar di atas mesh, spotlight layar.
- [ ] Contact shadow ada; karakter tidak melayang; kaki menapak;
      tangan menyambung lengan dan memegang properti secara anatomis.
- [ ] Crowd sekelas gaya karakter utama; kendaraan menghadap arah
      jalan; tidak ada ghost shadow/geometri ganda/tabrak.
- [ ] Kamera tidak di dalam objek/dinding; tidak ada frame kosong/
      rusak; blackdetect/freezedetect bersih kecuali cut disengaja.
- [ ] HUD rata tengah, subtitle tidak terpotong dan tidak menimpa
      wajah/tangan; safe area platform aman.
- [ ] Kontinuitas: posisi/gaze/properti/pakaian/waktu cerita (jam
      snapshot vs jam sesi) konsisten; rahasia cerita tidak bocor dini.

## Audio dari MP4 final

- [ ] LUFS dan true peak terukur, tanpa clipping; dialog jelas di atas
      musik; SFX sejajar event visual; tidak ada dialog tumpang tindih.
- [ ] Lip-sync pembicara benar; pendengar tidak lip-sync palsu.

## Skor & laporan

Rubrik 100: storytelling/hook 20, acting 15, kamera/komposisi 15,
environment/aset 10, kealamian animasi 10, konsistensi cerita 10,
dialog/audio 10, VFX/tipografi 5, teknis 5.

- [ ] Skor jujur per area dengan alasan; batas kemampuan dinyatakan
      (billboard 2.5D, instrumen sintesis, crowd sederhana, dll).
- [ ] SSIM hanya bukti konsistensi render, bukan kualitas setara
      referensi. Tes matematika bukan bukti kealamian.
- [ ] Deliverable lengkap: MP4, contact sheet, stills, identity check,
      stem audio, source yang benar-benar menghasilkan video, README,
      laporan QC, checksum.

## Publikasi

- [ ] Label AI aktif di tiap platform yang menyediakannya.
- [ ] Cek duplikat sebelum upload; caption siap per episode.
- [ ] Jadwal rilis disetujui pemilik; episode di bawah gerbang tidak
      naik meski jadwal menunggu.
