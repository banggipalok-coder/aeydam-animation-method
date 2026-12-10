# AEYDAM Universe — Chapter 01 "Hari Ketika Semua Orang Menghilang"

Serial animasi orisinal bersambung, 12 episode 60–90 detik, 9:16
1080×1920 30 fps, hybrid 2D/3D Remotion. Adam bangun di Kota Arunika
yang kosong, menerima pesan dari nomornya sendiri, bertemu Raka;
semua jam berhenti di 03.17. Canon lengkap ada di
[production-bible-ringkasan.md](production-bible-ringkasan.md) dan
naskah final di [naskah-final-ep03-ep12.md](naskah-final-ep03-ep12.md).

## Episode

| Ep | Judul kerja | Status jujur |
|---|---|---|
| EP01 | (pilot, v3.4) | QC 87 — standar minimum; pernah publish lalu dihapus dari semua platform 2026-12-08 |
| EP02 | Kota Tanpa Manusia | Buffer, audit jujur 64 |
| EP03 | Pesan Dari Diriku | Buffer, audit 68 |
| EP04 | Aku Tidak Sendirian | Buffer, audit 59 — rebuild total |
| EP05 | Ada yang Tidak Beres | Buffer, audit 57 — rebuild total |
| EP06 | Laboratorium Terkunci | Buffer, audit 64 |
| EP07 | Rekaman 03.17 | Buffer, audit 57 — rebuild total |
| EP08 | Ruangan Rahasia | Buffer, audit 51 — rebuild total |
| EP09 | Dunia yang Palsu | Buffer, audit 49 — rebuild total |
| EP10 | Rahasia Raka | Buffer, audit 64 |
| EP11 | Pilihan Terakhir | Buffer, audit 62 |
| EP12 | Selamat Datang Kembali | Buffer, audit 57 — rebuild total |

Klaim internal awal "buffer QC 89→99" **ditarik** setelah Adam menilai
hasilnya downgrade visual. Audit jujur lengkap:
[audit-downgrade-ep02-ep12.md](audit-downgrade-ep02-ep12.md).
Penyebab: aktor digambar sebagai sisipan canvas screen-space dengan
tinggi bebas per shot ("speaker-scale" 1,5–2×) tanpa kunci tinggi
dunia/kamera, tanpa contact shadow. Perbaikan: engine mesh, tinggi
dunia terkunci (Adam 1,70 m), framing wide 18–24% / medium 28–38%,
close-up hanya via kamera, tabel tinggi karakter % di QC, stills bukti
disetujui Adam sebelum render ulang penuh. Rilis ditahan untuk jadwal
bertahap; belum ada episode Chapter 01 yang live saat ini.

Rencana produksi: [production-plan-ep02-ep12.md](production-plan-ep02-ep12.md).
Contoh kode: `../../examples/universe-ch01/` (EP01 v3.4, EP02, EP03).

## Batch belajar 01–08 + Master SDK

Fondasi teknik dibangun per batch (karakter, rig/animasi, acting,
ECHO, residensial, kota, fasilitas, geometri 07A, lighting 07B,
kamera/VFX 07C, HUD/tipografi 07D, Master SDK). Pelajaran tiap batch
ada di [batch-lessons/](batch-lessons/) dan ringkasannya di
[pelajaran-batch-01-07d-master-sdk.md](pelajaran-batch-01-07d-master-sdk.md).
Batch adalah fondasi, bukan plafon kualitas: produksi harus
berinovasi melampauinya sambil menjaga canon/identitas.
