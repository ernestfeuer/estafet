-- =====================================================================
-- 014 — Buku tambahan dari folder brand/picture_item/Buku (10 foto).
--
-- Bagian A: menimpa foto placeholder pada 2 buku lama dengan foto asli,
--           dan menyamakan judulnya dengan sampul buku:
--           - Dasar Pemrograman Python  -> Buku Ilmu Komputer
--           - Manajemen Keuangan 1      -> foto sampul Manajemen Keuangan
-- Bagian B: 8 buku baru (id 023-030) sesuai foto yang diberikan.
-- =====================================================================

-- ---------------------------------------------------------------------
-- A. Timpa foto + judul buku lama agar sesuai sampul asli
-- ---------------------------------------------------------------------
update items set
  nama = 'Buku Ilmu Komputer',
  deskripsi = 'Buku ajar Ilmu Komputer penerbit Litnus, materi dasar dunia komputer untuk mahasiswa. Sampul masih rapi.',
  kekurangan = 'Isi lengkap, hanya ada bekas pemakaian tipis di sudut sampul.',
  mata_kuliah = 'Ilmu Komputer',
  diperbarui_pada = now()
 where id = '10000000-0000-0000-0000-000000000005';

update item_photos set url = '/produk/buku-ilmu-komputer.jpg'
 where slot in ('depan', 'detail', 'cacat')
   and item_id = '10000000-0000-0000-0000-000000000005';

update item_photos set url = '/produk/buku-manajemen-keuangan.jpg'
 where slot in ('depan', 'detail', 'cacat')
   and item_id = '10000000-0000-0000-0000-000000000006';

-- ---------------------------------------------------------------------
-- B. 8 buku baru (id 023-030)
-- ---------------------------------------------------------------------
insert into items (
  id, seller_id, nama, kategori, harga, harga_baru, lama_pakai_bulan, kondisi,
  deskripsi, lokasi_serah_terima, jarak_m, donasi_otomatis, status,
  kekurangan, fungsi_normal, lengkap, pernah_diperbaiki,
  jurusan, semester, mata_kuliah
)
values
  ('10000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000001',
   'Buku Digital Marketing', 'Buku', 60000, 140000, 5, 'Bagus',
   'Buku Digital Marketing (Indigo Media), strategi entrepreneurship untuk menembus pasar internasional. Cocok untuk tugas pemasaran digital.',
   'Gerbang kampus', 350, false, 'tersedia',
   'Isi lengkap tanpa coretan, hanya bekas pemakaian tipis di sampul.', true, true, false,
   'Bisnis Digital', 3, 'Digital Marketing'),

  ('10000000-0000-0000-0000-000000000024', '00000000-0000-0000-0000-000000000003',
   'Buku Ekonomi Manajerial', 'Buku', 40000, 95000, 24, 'Cukup',
   'Ekonomi Manajerial terbitan Erlangga. Materi kuliah ekonomi manajerial lengkap sampai bab terakhir.',
   'Gerbang kampus', 400, false, 'tersedia',
   'Sampul lekuk dan sudut bergelombang karena lama dipakai, isi lengkap tanpa coretan.', true, true, false,
   'Manajemen', 2, 'Ekonomi Manajerial'),

  ('10000000-0000-0000-0000-000000000025', '00000000-0000-0000-0000-000000000002',
   'Buku Ekonomi Moneter - Nopirin Edisi 4', 'Buku', 35000, 120000, 30, 'Bagus',
   'Ekonomi Moneter Buku 1 karya Nopirin, Ph.D (BPFE Yogyakarta), edisi ke-4. Buku klasik wajib ekonomi.',
   'Kantin fakultas', 450, false, 'tersedia',
   'Ada bekas stiker harga di sampul, isi bersih tanpa catatan.', true, true, false,
   'Manajemen', 3, 'Ekonomi Moneter'),

  ('10000000-0000-0000-0000-000000000026', '00000000-0000-0000-0000-000000000003',
   'Buku Hukum Bisnis', 'Buku', 55000, 125000, 6, 'Bagus',
   'Buku bacaan wajib mahasiswa sekolah bisnis dan ekonomi karya Prof. Dr. Alexander Hery, S.E., M.Si., M.M.B.A.',
   'Gerbang kampus', 400, false, 'tersedia',
   'Isi lengkap, sampul masih rapi.', true, true, false,
   'Bisnis Digital', 1, 'Hukum Bisnis'),

  ('10000000-0000-0000-0000-000000000027', '00000000-0000-0000-0000-000000000002',
   'Buku Manajemen Keuangan 2', 'Buku', 50000, 110000, 8, 'Bagus',
   'Lanjutan buku Manajemen Keuangan: ringkasan teori, soal dan penyelesaian karya Jamaluddin, S.E., M.M. Pasangan yang bagus untuk belajar ujian.',
   'Kantin fakultas', 450, false, 'tersedia',
   'Isi lengkap tanpa coretan.', true, true, false,
   'Manajemen', 3, 'Manajemen Keuangan'),

  ('10000000-0000-0000-0000-000000000028', '00000000-0000-0000-0000-000000000005',
   'Buku Matematika Bisnis', 'Buku', 50000, 115000, 7, 'Bagus',
   'Matematika Bisnis karya Vita Floriyani, S.Si., M.Si. (Litnus). Dilengkapi contoh soal untuk latihan ujian.',
   'Perpustakaan', 300, false, 'tersedia',
   'Isi lengkap, sampul rapi.', true, true, false,
   'Informatika', 1, 'Matematika Bisnis'),

  ('10000000-0000-0000-0000-000000000029', '00000000-0000-0000-0000-000000000004',
   'Buku Pengantar Akuntansi', 'Buku', 50000, 120000, 6, 'Bagus',
   'Buku ajar Pengantar Akuntansi karya Muhammad Saddam, M.Ak (Litnus). Wajib untuk semester awal Akuntansi.',
   'Area kos', 700, false, 'tersedia',
   'Isi lengkap tanpa catatan, sampul masih bersih.', true, true, false,
   'Akuntansi', 1, 'Pengantar Akuntansi'),

  ('10000000-0000-0000-0000-000000000030', '00000000-0000-0000-0000-000000000004',
   'Buku Pengantar Statistika Ekonomi dan Bisnis Jilid 1', 'Buku', 40000, 105000, 20, 'Bagus',
   'Pengantar Statistika Ekonomi dan Bisnis Jilid 1 (Deskriptif), terbitan UST Yogyakarta. Materi statistika dasar lengkap.',
   'Area kos', 700, false, 'tersedia',
   'Ada bekas stiker harga di sampul, tepi sampul sedikit bergelombang.', true, true, false,
   'Akuntansi', 2, 'Statistika Ekonomi dan Bisnis')
on conflict (id) do nothing;

insert into item_photos (item_id, slot, url)
values
  ('10000000-0000-0000-0000-000000000023', 'depan', '/produk/buku-digital-marketing.jpg'),
  ('10000000-0000-0000-0000-000000000024', 'depan', '/produk/buku-ekonomi-manajerial.jpg'),
  ('10000000-0000-0000-0000-000000000025', 'depan', '/produk/buku-ekonomi-moneter.jpg'),
  ('10000000-0000-0000-0000-000000000026', 'depan', '/produk/buku-hukum-bisnis.jpg'),
  ('10000000-0000-0000-0000-000000000027', 'depan', '/produk/buku-manajemen-keuangan-2.jpg'),
  ('10000000-0000-0000-0000-000000000028', 'depan', '/produk/buku-matematika-bisnis.jpg'),
  ('10000000-0000-0000-0000-000000000029', 'depan', '/produk/buku-pengantar-akuntansi.jpg'),
  ('10000000-0000-0000-0000-000000000030', 'depan', '/produk/buku-statistika-ekonomi.jpg')
on conflict (item_id, slot) do nothing;
