# Environment Mesh & Lighting

## Satu dunia, bukan koleksi wallpaper

- Lokasi dibangun sebagai geometri mesh segitiga nyata dengan grup
  semantik (ID bangunan/lokasi canon bertahan sampai ekspor), dari
  registry koordinat satu sumber: scene, peta, dan tes membaca data
  yang sama.
- Denah konsisten: interior cutaway (dinding belakang + satu sisi)
  berbagi footprint dengan eksteriornya; pintu interior-eksterior
  adalah titik dunia yang sama.
- Detail fisik berskala manusia: frame/sill/mullion jendela berlapis
  kedalaman, awning, curb, marka jalan, rak + produk, pod. Jendela
  fisik mahal segitiga — produksi wajib LOD jendela + indexed geometry.
- Zebra crossing adalah marka di bidang jalan mengikuti perspektif
  mesh, bukan slab krem melayang di atas aspal.
- Mode empty/alive memakai kamera dan geometri yang sama persis;
  yang berubah hanya populasi/cahaya — kontras kota kosong vs ramai
  terbaca sebagai dunia yang sama.

## Renderer

- Near-plane clipping + depth per-pixel (reciprocal-depth) menggantikan
  painter sorting yang salah oklusi.
- Karakter billboard adalah sprite satu bidang depth di titik tanah
  dunia; batasnya: tidak bisa tertutup sebagian oleh objek di
  depannya — staging harus menghormati batas ini.
- Scenery dibangkitkan dengan seed terkunci di namespace terpisah dari
  canon, agar deterministik antar render.

## Lighting & atmosfer

- Pisahkan geometri dari cahaya: preset cahaya per shot adalah bahasa
  penyutradaraan (pagi/sore/malam/interior), model tidak berubah.
- Lampu lahir dari geometri yang terlihat (centroid grup emissive →
  posisi/arah/radius/power/cone) agar pool cahaya menempel permukaan,
  bukan overlay layar.
- Jendela menyala adalah state cerita (`windowLitRatio`): kota kosong
  ≈0–0,1, kota hidup ≈0,6. Hash deterministik hanya memilih pane mana;
  jebakan yang pernah kami temui: `power=0` tidak mematikan jendela.
- Shadow matahari + cone/falloff lampu lokal, fog/haze, shaft jendela,
  AO, bloom selektif, roll-off highlight, vignette. Waspadai plafon
  interior bloom meledak dan pagi yang pucat berkabut.
- Karakter menerima tint cahaya scene + contact shadow; karakter datar
  di ruangan bercahaya adalah tanda tempelan.
- Crowd figuran harus sekelas gaya dengan karakter utama (proporsi,
  shading) — manekin low-poly di samping karakter chibi terbaca rusak.
