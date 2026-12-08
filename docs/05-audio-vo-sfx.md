# Audio: VO, SFX, Musik

## Voice-over

- Satu suara konsisten per karakter/narator, model dan setting sama
  antar episode; registry voice mencatat ID (di repo publik: placeholder),
  peran, dan status persetujuan. Mengganti Voice ID sembarangan dilarang.
- Naskah final dulu, baru TTS; durasi audio aktual menentukan timing
  shot/subtitle/viseme — bukan sebaliknya.
- eSpeak/sintesis lokal hanya untuk uji timing, tidak pernah jadi VO
  produksi.
- Perhatikan lisensi paket TTS untuk pemakaian komersial; jangan
  meniru suara kreator lain tanpa izin. API key tidak pernah masuk repo.

## SFX dengan earshot

[earshot](https://github.com/Leonxlnx/earshot) membangkitkan sound
effect dari permintaan teks, CPU-only, tanpa model audio:

```bash
earshot make "a fast crisp whoosh"
earshot sounds            # katalog desain
earshot recipe --example
```

- `make` menulis WAV dengan nama file-nya sendiri di direktori kerja;
  periksa nama yang dicetak dan probe file itu (flag `--out` bisa
  diabaikan).
- Output melaporkan durasi, posisi peak (sejajarkan peak ke frame
  impact/cut), dan LUFS. Pilihan katalog adalah tebakan bila bunyi
  persisnya tidak ada — alatnya sendiri yang bilang, percayai itu.
- Contoh terverifikasi: loop hujan + guntur jauh untuk episode hujan,
  petir visual disinkronkan ke bunyi guntur.
- Tetap QC dengan telinga/ukuran sebelum publikasi.

## Musik adaptif & mixing

- Cue sheet emosi per shot; motif orisinal dikembangkan antar episode
  (resolusi hangat di finale, musik berhenti total di cliffhanger).
- Stem terpisah: voice, musik, foley, ambience. Ducking musik di bawah
  dialog dengan sidechain/lookahead dari envelope voice; stem
  menjumlah eksak ke mix.
- Foley mengikuti event visual (relay lampu lalu lintas, getar ponsel,
  langkah, warung); ambience kota kosong vs kota ramai harus berbeda —
  keheningan adalah cerita.
- Target ukur: dialog jelas di atas musik (rasio voice/musik ≥11 dB),
  loudness akhir sekitar −14 s.d. −17 LUFS, true peak ≤ −1 dBTP,
  tanpa clipping. Ukur dari MP4 final, bukan dari stem saja.
- Instrumen sintesis belum tentu lolos audisi manusia; nyatakan batas
  itu di laporan QC.
