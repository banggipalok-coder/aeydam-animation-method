# Diagnosis EP04 v3 → v4 (penolakan Adam 0:08)

Adam benar: tangan kecil aneh menempel sisi kepala, badan nyamuk
kebesaran, masih banyak glitch/kekurangan. Audit visual 17 scene
(`qc/audit-v4-child/AUDIT.md`) + audit kode menemukan akar yang
tidak tertangkap frame-diff v3:

## Akar utama
1. **Tangan terpotong viewBox SVG.** Master 410×810, rambut selebar
   358 px; tangan terangkat keluar kanvas (window R bbox x −20..93,
   L x 341..448) sehingga hilang/terpotong permanen saat rasterisasi,
   lalu muncul kecil menempel rambut. Pose window/wave/reveal/point
   semua menargetkan tangan dekat kepala.
2. **Nyamuk kebesaran.** Abdomen diameter s/d 22,4u (L/D 3,1), toraks
   27×21u, span visual 1,49× lenM; swarm 0,10–0,16 m (9–14% tinggi
   aktor terbaca), hero hook 0,54 m di karpet bukan macro kulit.
   Nyamuk tidak pernah berbalik arah (headingOf abs) = terbang mundur;
   4 sayap terbaca (ghost ±1,6); kepak 5,5–9 Hz aliasing.
3. **Bulan rusak**: bola faceted + bola sabit gelap berpotongan,
   potongan berubah antar-frame. Swarm tembus kusen/kubah, merayap
   lantai; lantai ghost alpha bertumpuk; weker teks meluber kotak;
   karpet berlian raksasa; proboscis mikro manik-manik.

## Perbaikan v4
- Kanvas aktor berpadding viewBox −95 −15 600 840: tangan terangkat
  tidak terpotong lagi. Skala tangan 1,22×, semua pose front memakai
  pack tangan yang sama (tidak pop ukuran). Pose window front
  didesain ulang: satu telapak terbuka di luar siluet kepala
  (wrist FK 19,262), tangan lain turun; reveal/point/present/cta/
  flex menjauhkan tangan dari kepala; rotasi pergelangan dikoreksi
  agar jari terbaca.
- Nyamuk ramping: abdomen r 3,55+3,1·belly, toraks 10,5×7,8, kepala
  r6,2, sayap 68u, proboscis 42u; swarm lenM 0,055–0,075, hero hook
  0,34, hook-adam 0,30, mirror 0,085; flip arah gerak; ghost sayap
  ±0,7 alpha 0,045; kepak 3,5 Hz.
- Bulan purnama utuh + kawah; swarm dipusatkan di jendela/kubah/
  perut dengan radius kecil; swarm kota/closing diturunkan agar
  terlihat; alpha lantai ghost dipotong separuh; motif karpet
  diperkecil; teks weker muat kotak; proboscis mikro tabung halus
  64 segmen; adiposit diperkecil; perut overlay diperkecil.
- Kamera shake yang tertelan komentar dihidupkan; variasi ukuran
  swarm dipersempit.

Audio, HUD EP03, papan tegak, cermin, identitas tidak diubah.
Keputusan publish = verdict Adam atas preview full v4.
