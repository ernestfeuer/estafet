-- =====================================================================
-- Estafet — data contoh untuk demo dan pengujian
-- Jalankan setelah 001, 002, dan 003.
--
-- Catatan penting:
-- - Bagian A membuat akun demo di auth.users. Kalau versi Supabase-mu
--   menolak INSERT ke auth.users, buat 5 pengguna lewat menu
--   Authentication > Users (email di bawah, kata sandi: estafet123),
--   lalu jalankan ulang hanya bagian B.
-- - Foto memakai jalur /produk/*.jpg dari folder public aplikasi.
--   Setelah ada Storage, ganti kolom url dengan URL Supabase Storage.
-- =====================================================================

-- ---------------------------------------------------------------------
-- A. Akun demo (kata sandi semuanya: estafet123)
-- ---------------------------------------------------------------------
-- PENTING: kolom teks bertipe string di Auth tidak boleh NULL. GoTrue
-- meng-scan langsung ke struct Go, sehingga NULL menyebabkan login gagal
-- dengan "500 Database error querying schema". Itu sebabnya semua kolom
-- token diisi string kosong di bawah.
insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new,
  email_change_token_current, email_change, phone, phone_change,
  phone_change_token, reauthentication_token
)
values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000',
   'authenticated', 'authenticated', 'agus@estafet.demo', crypt('estafet123', gen_salt('bf')),
   now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"nama":"Agus Pratama"}',
   '', '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000',
   'authenticated', 'authenticated', 'nadia@estafet.demo', crypt('estafet123', gen_salt('bf')),
   now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"nama":"Nadia Salsabila"}',
   '', '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000',
   'authenticated', 'authenticated', 'bimo@estafet.demo', crypt('estafet123', gen_salt('bf')),
   now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"nama":"Bimo Prasetyo"}',
   '', '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000',
   'authenticated', 'authenticated', 'kirana@estafet.demo', crypt('estafet123', gen_salt('bf')),
   now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"nama":"Kirana Ayu"}',
   '', '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000000',
   'authenticated', 'authenticated', 'daffa@estafet.demo', crypt('estafet123', gen_salt('bf')),
   now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"nama":"Daffa Ramadhan"}',
   '', '', '', '', '', '', '', '', '')
on conflict (id) do nothing;

-- Identitas email wajib ada. Tanpa baris ini GoTrue gagal memuat pengguna
-- meskipun baris auth.users sudah benar.
insert into auth.identities (provider_id, user_id, identity_data, provider,
                             last_sign_in_at, created_at, updated_at)
select u.id::text, u.id,
       jsonb_build_object('sub', u.id::text, 'email', u.email,
                          'email_verified', true, 'phone_verified', false),
       'email', now(), now(), now()
  from auth.users u
 where u.email like '%@estafet.demo'
   and not exists (select 1 from auth.identities i where i.user_id = u.id);

-- ---------------------------------------------------------------------
-- B. Profil
-- ---------------------------------------------------------------------
insert into profiles (id, nama, jurusan, angkatan, kampus, avatar, terverifikasi, rating_rata, jumlah_terjual)
values
  ('00000000-0000-0000-0000-000000000001', 'Agus Pratama', 'Bisnis Digital', 2025,
   'Universitas Negeri Makassar', 'gunung', true, 4.9, 14),
  ('00000000-0000-0000-0000-000000000002', 'Nadia Salsabila', 'Manajemen', 2023,
   'Universitas Hasanuddin', 'pantai', true, 4.8, 9),
  ('00000000-0000-0000-0000-000000000003', 'Bimo Prasetyo', 'Bisnis Digital', 2021,
   'Universitas Muhammadiyah Makassar', 'hutan', false, 4.6, 5),
  ('00000000-0000-0000-0000-000000000004', 'Kirana Ayu', 'Akuntansi', 2023,
   'Universitas Islam Negeri Alauddin Makassar', 'bukit', false, 4.7, 3),
  ('00000000-0000-0000-0000-000000000005', 'Daffa Ramadhan', 'Informatika', 2020,
   'Universitas Negeri Makassar', 'senja', false, 4.5, 11)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- C. Barang
-- ---------------------------------------------------------------------
insert into items (
  id, seller_id, nama, kategori, harga, harga_baru, lama_pakai_bulan, kondisi,
  deskripsi, lokasi_serah_terima, jarak_m, donasi_otomatis, status,
  kekurangan, fungsi_normal, lengkap, pernah_diperbaiki,
  jurusan, semester, mata_kuliah
)
values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003',
   'Kipas Angin Meja Cosmos', 'Elektronik', 135000, 250000, 12, 'Bagus',
   'Kipas angin meja, angin masih kencang dan tidak berisik. Cocok untuk kamar kos sempit.',
   'Gerbang kampus', 350, false, 'tersedia',
   'Kisi depan sedikit berdebu, sudah dibersihkan. Kabel masih original.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001',
   'Rice Cooker Mini 1,8 L', 'Dapur', 120000, 299000, 18, 'Bagus',
   'Masak nasi 2-3 porsi sekali masak. Panci dalamnya masih mulus, kabel aman.',
   'Kantin fakultas', 500, false, 'tersedia',
   'Tutup sedikit longgar, tapi masih menutup rapat saat memasak.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002',
   'Lampu Belajar LED', 'Elektronik', 25000, 129000, 24, 'Cukup',
   'Lampu meja hemat listrik, goresan kecil di lengan lampu. Cahaya masih terang.',
   'Area kos', 120, true, 'tersedia',
   'Goresan di lengan lampu, engsel agak kendor.', true, false, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000005',
   'Meja Belajar Kayu 120 cm', 'Furnitur', 250000, 650000, 30, 'Bagus',
   'Meja belajar kokoh, ada laci kecil. Ada bekas tempelan stiker, mudah dibersihkan.',
   'Area kos', 900, false, 'tersedia',
   'Bekas tempelan stiker di sudut, laci sedikit seret.', true, true, false,
   null, null, null),

  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000005',
   'Dasar Pemrograman Python', 'Buku', 45000, 120000, 6, 'Bagus',
   'Buku pegangan semester 1, catatan pensil di beberapa halaman.',
   'Perpustakaan', 300, false, 'tersedia',
   'Catatan pensil di bab 2 dan 3, bisa dihapus.', true, true, false,
   'Informatika', 1, 'Algoritma & Pemrograman'),

  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000002',
   'Manajemen Keuangan 1', 'Buku', 55000, 150000, 12, 'Bagus',
   'Edisi terbaru, mulus. Ada ringkasan rumus di halaman belakang.',
   'Kantin fakultas', 450, false, 'tersedia',
   'Ada tulisan tangan ringkas di halaman belakang.', true, true, false,
   'Manajemen', 3, 'Manajemen Keuangan')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- D. Foto bukti kondisi (3 slot per barang)
-- ---------------------------------------------------------------------
insert into item_photos (item_id, slot, url)
select i.id, s.slot::slot_foto,
       '/produk/' || substr(i.id::text, -1) || '.jpg'
  from items i
  cross join (values ('depan'), ('detail'), ('cacat')) as s(slot)
 where i.id::text like '10000000-0000-0000-0000-00000000000%'
on conflict (item_id, slot) do nothing;

-- ---------------------------------------------------------------------
-- E. Papan Dicari
-- ---------------------------------------------------------------------
insert into requests (id, buyer_id, nama_barang, harga_maks, catatan, status)
values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003',
   'Kipas angin', 100000, 'Yang penting angin kencang, dekat kampus ya.', 'terbuka'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004',
   'Meja belajar lipat', 150000, 'Butuh sebelum minggu depan, kosku dekat gerbang.', 'terbuka'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002',
   'Buku Akuntansi Biaya', 75000, 'Edisi mana saja, yang penting lengkap.', 'terbuka')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- F. Percakapan contoh
-- ---------------------------------------------------------------------
insert into threads (id, item_id, buyer_id, seller_id)
values ('30000000-0000-0000-0000-000000000001',
        '10000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000003')
on conflict (id) do nothing;

insert into messages (thread_id, sender_id, teks, dibaca, dibuat_pada)
values
  ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'Halo, kipasnya masih ada?', true, now() - interval '2 days'),
  ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003',
   'Masih ada, Kak. Bisa diambil di gerbang kampus.', true, now() - interval '2 days' + interval '8 minutes');

-- ---------------------------------------------------------------------
-- G. Transaksi contoh (satu berjalan, satu selesai)
-- ---------------------------------------------------------------------
insert into transactions (id, item_id, buyer_id, seller_id, status, hold_expires_at, dibuat_pada)
values
  ('40000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000004',
   '00000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000005',
   'Kesepakatan', now() + interval '20 hours', now()),
  ('40000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000001',
   'Selesai', null, now() - interval '3 days')
on conflict (id) do nothing;

insert into transaction_events (transaction_id, status, oleh, dibuat_pada)
values
  ('40000000-0000-0000-0000-000000000001', 'Kesepakatan',
   '00000000-0000-0000-0000-000000000001', now()),
  ('40000000-0000-0000-0000-000000000002', 'Kesepakatan',
   '00000000-0000-0000-0000-000000000003', now() - interval '3 days'),
  ('40000000-0000-0000-0000-000000000002', 'Bertemu',
   '00000000-0000-0000-0000-000000000003', now() - interval '3 days' + interval '2 hours'),
  ('40000000-0000-0000-0000-000000000002', 'Diserahkan',
   '00000000-0000-0000-0000-000000000001', now() - interval '3 days' + interval '5 hours'),
  ('40000000-0000-0000-0000-000000000002', 'Selesai',
   '00000000-0000-0000-0000-000000000003', now() - interval '3 days' + interval '6 hours');

-- Barang yang sedang ditahan harus berstatus dipesan.
update items set status = 'dipesan'
 where id = '10000000-0000-0000-0000-000000000004';

-- ---------------------------------------------------------------------
-- H. Ulasan
-- ---------------------------------------------------------------------
insert into reviews (transaction_id, from_user_id, to_user_id, skor, komentar)
values
  ('40000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000001',
   5, 'Barang sesuai foto, Kak Agus ramah. Recommended!')
on conflict (transaction_id, from_user_id) do nothing;
