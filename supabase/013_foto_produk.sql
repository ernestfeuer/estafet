-- =====================================================================
-- 013 — Foto produk asli dari folder brand/picture_item.
--
-- Bagian A: memasang foto asli untuk 4 barang contoh yang fotonya
--           cocok dengan gambar yang diberikan (kipas, rice cooker,
--           lampu belajar, meja belajar). Slot detail/cacat sementara
--           memakai foto yang sama agar galeri tetap sesuai kondisi
--           barang sebenarnya.
-- Bagian B: menambah 16 barang baru, satu per foto. Nama, kondisi,
--           dan catatan kekurangan ditulis agar logis dengan foto.
-- Semua foto disajikan dari /produk/ di folder public aplikasi.
-- =====================================================================

-- ---------------------------------------------------------------------
-- A. Foto asli untuk barang contoh yang sudah ada
-- ---------------------------------------------------------------------
update item_photos set url = '/produk/kipas-angin.jpg'
 where slot in ('depan', 'detail', 'cacat')
   and item_id = '10000000-0000-0000-0000-000000000001';

update item_photos set url = '/produk/rice-cooker-18l.jpg'
 where slot in ('depan', 'detail', 'cacat')
   and item_id = '10000000-0000-0000-0000-000000000002';

update item_photos set url = '/produk/lampu-belajar.webp'
 where slot in ('depan', 'detail', 'cacat')
   and item_id = '10000000-0000-0000-0000-000000000003';

update item_photos set url = '/produk/meja-belajar.jpg'
 where slot in ('depan', 'detail', 'cacat')
   and item_id = '10000000-0000-0000-0000-000000000004';

-- ---------------------------------------------------------------------
-- B. 16 barang baru (id 007-022), seller disebar ke 5 akun demo
-- ---------------------------------------------------------------------
insert into items (
  id, seller_id, nama, kategori, harga, harga_baru, lama_pakai_bulan, kondisi,
  deskripsi, lokasi_serah_terima, jarak_m, donasi_otomatis, status,
  kekurangan, fungsi_normal, lengkap, pernah_diperbaiki,
  jurusan, semester, mata_kuliah
)
values
  ('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000003',
   'Kipas Angin 2in1 Sanex 16 inci', 'Elektronik', 110000, 235000, 10, 'Bagus',
   'Kipas lantai yang bisa dipasang dinding (2in1), angin masih kencang. Timpelan hitam, cocok buat kamar kos.',
   'Gerbang kampus', 400, false, 'tersedia',
   'Cat di bagian bawah kaki sedikit terkelupas, kabel masih rapi.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000005',
   'Meja Lipat Kayu Serbaguna', 'Furnitur', 85000, 150000, 8, 'Bagus',
   'Meja lipat untuk laptop di kasur atau belajar santai, sudah ada slot pena dan tempat cangkir. Kaki lipatnya masih kencang.',
   'Area kos', 900, false, 'tersedia',
   'Sisa perekat pelindung di permukaan meja, tidak mengganggu.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000004',
   'Kasur Busa 90x200 Motif Batik', 'Furnitur', 150000, 420000, 14, 'Bagus',
   'Kasur busa single, masih empuk dan tidak ambles. Sarung motif batik biru masih kuat, bisa dicuci.',
   'Area kos', 700, false, 'tersedia',
   'Ada bekas tertekuk di sudut akibat penyimpanan, hilang setelah beberapa hari dipakai.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000002',
   'Kursi Belajar Putih Kaki Kayu', 'Furnitur', 175000, 350000, 9, 'Bagus',
   'Kursi plastik putih gaya skandinavia dengan kaki kayu, kuat dan ringan. Cocok untuk meja belajar.',
   'Kantin fakultas', 450, false, 'tersedia',
   'Ada goresan tipis di sandaran, tidak sampai bolong.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000003',
   'Kursi Tulis Lipat dengan Papan Meja', 'Furnitur', 95000, 260000, 12, 'Bagus',
   'Kursi lipat hitam dengan papan meja di sisi kanan, praktis untuk kelas atau seminar. Bantalan masih padat.',
   'Gerbang kampus', 350, false, 'tersedia',
   'Jaring di sandaran sedikit kendur, papan meja ada bekas noda pulpen.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001',
   'Lampu Belajar Fleco Lengan Panjang', 'Elektronik', 45000, 135000, 7, 'Bagus',
   'Lampu belajar lengan fleco hitam, bisa diatur tinggi dan arah cahayanya. Kepala lampu lebar 14 cm, cahaya terang.',
   'Area kos', 120, true, 'tersedia',
   'Engsel lengan perlu dikencangkan sesekali agar posisi tidak turun.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000005',
   'Mouse Wireless Hitam', 'Elektronik', 45000, 95000, 10, 'Bagus',
   'Mouse wireless hitam dengan dua tombol samping, cocok untuk kerja tugas dan desain. Koneksi stabil, baterai hemat.',
   'Perpustakaan', 300, false, 'tersedia',
   'Karet scroll masih enak, bekas pemakaian tipis di tombol kiri.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000004',
   'Paket Bantal Tidur 2 pcs', 'Lainnya', 35000, 90000, 12, 'Cukup',
   'Satu bantal kepala dan satu guling putih, sudah dicuci sebelum dijual. Cocok untuk penghuni kos baru.',
   'Area kos', 700, false, 'tersedia',
   'Warna putih mulai pudar di beberapa bagian, isi masih empuk.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-000000000002',
   'Pompa Galon Elektrik', 'Dapur', 30000, 80000, 6, 'Bagus',
   'Pompa air galon otomatis isi baterai, tinggal tekan tombol. Sudah termasuk selang dan kepala pompa cadangan.',
   'Kantin fakultas', 450, false, 'tersedia',
   'Butuh pengisian ulang baterai sekitar tiap 2 minggu, kepala selang sudah pernah diganti baru.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000016', '00000000-0000-0000-0000-000000000001',
   'Rak Sepatu 3 Tingkat', 'Furnitur', 75000, 190000, 10, 'Bagus',
   'Rak serbaguna 3 tingkat gabus dengan rangka besi hitam, bisa untuk sepatu, buku, atau perlengkapan mandi.',
   'Gerbang kampus', 350, false, 'tersedia',
   'Satu baut penutup di kaki hilang, sudah diganti baut pasaran.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000017', '00000000-0000-0000-0000-000000000003',
   'Setrika Maspion HA-271', 'Elektronik', 55000, 120000, 14, 'Bagus',
   'Setrika listrik Maspion 300 W, pemanasan cepat dan anti lengket. Dial suhu masih enak diputar.',
   'Gerbang kampus', 400, false, 'tersedia',
   'Ada bekas gosong tipis di talang kering, fungsi setrika normal.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000018', '00000000-0000-0000-0000-000000000005',
   'Stand Laptop Lipat Aluminium', 'Elektronik', 50000, 115000, 8, 'Seperti baru',
   'Stand laptop aluminium lipat, tinggi bisa diatur. Laptop tidak cepat panas saat dipakai ngerjain tugas.',
   'Perpustakaan', 300, false, 'tersedia',
   'Masih lengkap dengan pembawa lipat, hampir tanpa bekas pakai.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000019', '00000000-0000-0000-0000-000000000002',
   'Hanger Gantungan Kayu 5 pcs', 'Lainnya', 20000, 50000, 6, 'Bagus',
   'Lima hanger kayu warna natural dengan rel bawah untuk celana. Kokoh, tidak mudah bengkok seperti hanger plastik.',
   'Kantin fakultas', 450, false, 'tersedia',
   'Ujung rel satu hanger sedikit lecet, fungsi gantung normal.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000020', '00000000-0000-0000-0000-000000000004',
   'Kapstok Gantungan Stainless 5 Hook', 'Lainnya', 25000, 60000, 5, 'Seperti baru',
   'Kapstok dinding stainless 5 gantungan, kuat untuk tas, jaket, atau handuk. Tinggal tempel atau sekrup.',
   'Area kos', 700, false, 'tersedia',
   'Lem perekat bawaan sudah dipakai, sebaiknya pakai sekrup atau lem baru.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000002',
   'Buku Pengantar Manajemen', 'Buku', 55000, 130000, 6, 'Bagus',
   'Buku wajib semester awal Manajemen karya Rita Pujiana, S.E., MM. Sampul masih rapi, isi lengkap.',
   'Kantin fakultas', 450, false, 'tersedia',
   'Ada stabilo kuning di beberapa bab awal.', true, true, false,
   'Manajemen', 1, 'Pengantar Manajemen'),

  ('10000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-000000000001',
   'Buku Pendidikan Kewarganegaraan', 'Buku', 45000, 100000, 8, 'Bagus',
   'Buku ajar mata kuliah Pendidikan Kewarganegaraan untuk perguruan tinggi (Litnus). Isi masih putih bersih.',
   'Gerbang kampus', 350, false, 'tersedia',
   'Sudut sampul belakang sedikit bergelombang karena disimpan bertumpuk.', true, true, false,
   'Informatika', 1, 'Pendidikan Kewarganegaraan')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- C. Foto depan untuk semua barang baru
-- ---------------------------------------------------------------------
insert into item_photos (item_id, slot, url)
values
  ('10000000-0000-0000-0000-000000000007', 'depan', '/produk/kipas-angin-2in1.jpg'),
  ('10000000-0000-0000-0000-000000000008', 'depan', '/produk/meja-belajar-lipat.jpg'),
  ('10000000-0000-0000-0000-000000000009', 'depan', '/produk/kasur-busa.jpg'),
  ('10000000-0000-0000-0000-000000000010', 'depan', '/produk/kursi-belajar-putih.jpg'),
  ('10000000-0000-0000-0000-000000000011', 'depan', '/produk/kursi-meja-belajar.jpg'),
  ('10000000-0000-0000-0000-000000000012', 'depan', '/produk/lampu-belajar-2.jpg'),
  ('10000000-0000-0000-0000-000000000013', 'depan', '/produk/mouse-laptop.jpg'),
  ('10000000-0000-0000-0000-000000000014', 'depan', '/produk/paket-bantal-tidur.jpg'),
  ('10000000-0000-0000-0000-000000000015', 'depan', '/produk/pompa-galon.webp'),
  ('10000000-0000-0000-0000-000000000016', 'depan', '/produk/rak-sepatu.jpg'),
  ('10000000-0000-0000-0000-000000000017', 'depan', '/produk/setrika-maspion.jpg'),
  ('10000000-0000-0000-0000-000000000018', 'depan', '/produk/stand-holder-laptop.jpg'),
  ('10000000-0000-0000-0000-000000000019', 'depan', '/produk/hanger-kayu.jpg'),
  ('10000000-0000-0000-0000-000000000020', 'depan', '/produk/kapstok-gantungan.webp'),
  ('10000000-0000-0000-0000-000000000021', 'depan', '/produk/buku-pengantar-manajemen.jpg'),
  ('10000000-0000-0000-0000-000000000022', 'depan', '/produk/buku-pendidikan-kewarganegaraan.webp')
on conflict (item_id, slot) do nothing;
