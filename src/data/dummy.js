// Data dummy untuk prototype Estafet. Tidak ada server, semua data statis.
// Pengguna pertama (u1) dianggap sebagai pengguna yang sedang login.
// Semua mahasiswa berlatar kampus di Makassar.

export const CAMPUS_NAME = 'Universitas Negeri Makassar'

// Empat langkah transaksi. "Diserahkan" adalah keadaan menunggu pembeli
// menekan "Barang diterima"; hanya pembeli yang boleh menyelesaikannya.
export const TRANSACTION_STEPS = ['Kesepakatan', 'Bertemu', 'Diserahkan', 'Selesai']

export const CATEGORIES = ['Semua', 'Furnitur', 'Elektronik', 'Dapur', 'Buku', 'Lainnya']

export const CONDITIONS = ['Seperti baru', 'Bagus', 'Cukup']

export const HANDOVER_PLACES = [
  'Gerbang kampus',
  'Perpustakaan',
  'Kantin fakultas',
  'Area kos',
]

export const MAJORS = ['Bisnis Digital', 'Manajemen', 'Akuntansi', 'Informatika']

export const users = [
  {
    id: 'u1',
    nama: 'Agus Pratama',
    profilLengkap: true,
    statusVerifikasi: 'diverifikasi',
    avatar: 'gunung',
    jurusan: 'Bisnis Digital',
    angkatan: 2025,
    kampus: 'Universitas Negeri Makassar',
    terverifikasi: true,
    rating: 4.9,
    jumlahTerjual: 14,
  },
  {
    id: 'u2',
    nama: 'Nadia Salsabila',
    avatar: 'pantai',
    jurusan: 'Manajemen',
    angkatan: 2023,
    kampus: 'Universitas Hasanuddin',
    terverifikasi: true,
    rating: 4.8,
    jumlahTerjual: 9,
  },
  {
    id: 'u3',
    nama: 'Bimo Prasetyo',
    avatar: 'hutan',
    jurusan: 'Bisnis Digital',
    angkatan: 2021,
    kampus: 'Universitas Muhammadiyah Makassar',
    terverifikasi: false,
    rating: 4.6,
    jumlahTerjual: 5,
  },
  {
    id: 'u4',
    nama: 'Kirana Ayu',
    avatar: 'bukit',
    jurusan: 'Akuntansi',
    angkatan: 2023,
    kampus: 'Universitas Islam Negeri Alauddin Makassar',
    terverifikasi: false,
    rating: 4.7,
    jumlahTerjual: 3,
  },
  {
    id: 'u5',
    nama: 'Daffa Ramadhan',
    avatar: 'senja',
    jurusan: 'Informatika',
    angkatan: 2020,
    kampus: 'Universitas Negeri Makassar',
    terverifikasi: false,
    rating: 4.5,
    jumlahTerjual: 11,
  },
]

// Foto produk untuk prototype ini, disimpan di public/produk dan dipasang per id barang.
// Kalau foto gagal dimuat, ProductImage otomatis kembali ke ilustrasi SVG.
const FOTO_PRODUK = {
  i1: '/produk/i1.jpg',
  i2: '/produk/i2.jpg',
  i3: '/produk/i3.jpg',
  i4: '/produk/i4.jpg',
  i5: '/produk/i5.jpg',
  i6: '/produk/i6.jpg',
  i7: '/produk/i7.jpg',
  i8: '/produk/i8.jpg',
  i9: '/produk/i9.jpg',
  i10: '/produk/i10.jpg',
  i11: '/produk/i11.jpg',
  i12: '/produk/i12.jpg',
  b1: '/produk/b1.jpg',
  b2: '/produk/b2.jpg',
  b3: '/produk/b3.jpg',
  b4: '/produk/b4.jpg',
  b5: '/produk/b5.jpg',
}

const denganFoto = (daftar) =>
  daftar.map((item) => ({ ...item, foto: FOTO_PRODUK[item.id] }))

// Sebagian barang punya bukti kondisi lengkap (3 foto + pengakuan kekurangan).
// Sisanya sengaja dibiarkan kosong supaya peringatan "belum unggah bukti"
// juga kelihatan saat demo. Foto memakai aset yang sama karena prototype
// ini belum punya unggahan sungguhan.
const BUKTI_KONDISI = {
  i1: {
    kekurangan: 'Kisi depan sedikit berdebu, sudah dibersihkan. Kabel masih original.',
    checklist: { fungsiNormal: true, lengkap: true, pernahDiperbaiki: false },
  },
  i9: {
    kekurangan: 'Satu tutup kaca retak tipis di pinggir, tidak bocor.',
    checklist: { fungsiNormal: true, lengkap: false, pernahDiperbaiki: false },
  },
  b1: {
    kekurangan: 'Ada catatan pensil di bab 2 dan 3, bisa dihapus.',
    checklist: { fungsiNormal: true, lengkap: true, pernahDiperbaiki: false },
  },
}

// Foto bukti kondisi: tiga sudut berbeda supaya demo tidak menampilkan
// gambar yang sama tiga kali. Varian detail dan kekurangan dibuat dari
// foto aslinya (zoom, dan penanda untuk bagian yang cacat).
const FOTO_BUKTI = {
  i1: {
    depan: '/produk/i1.jpg',
    detail: '/produk/i1-detail.png',
    cacat: '/produk/i1-cacat.png',
  },
  i9: {
    depan: '/produk/i9.jpg',
    detail: '/produk/i9-detail.png',
    cacat: '/produk/i9-cacat.png',
  },
  b1: {
    depan: '/produk/b1.jpg',
    detail: '/produk/b1-detail.png',
    cacat: '/produk/b1-cacat.png',
  },
}

const denganBukti = (daftar) =>
  daftar.map((item) => {
    const bukti = BUKTI_KONDISI[item.id]
    if (!bukti) return item
    return {
      ...item,
      buktiKondisi: {
        foto: FOTO_BUKTI[item.id] || {
          depan: FOTO_PRODUK[item.id],
          detail: FOTO_PRODUK[item.id],
          cacat: FOTO_PRODUK[item.id],
        },
        kekurangan: bukti.kekurangan,
        checklist: bukti.checklist,
      },
    }
  })

export const items = denganBukti(denganFoto([
  {
    id: 'i1',
    sellerId: 'u3',
    nama: 'Kipas Angin Meja Cosmos',
    kategori: 'Elektronik',
    harga: 135000,
    hargaBaru: 250000,
    lamaPakaianBulan: 12,
    kondisi: 'Bagus',
    deskripsi: 'Kipas angin meja, angin masih kencang dan tidak berisik. Cocok untuk kamar kos sempit.',
    jarakM: 350,
    lokasiSerahTerima: 'Gerbang kampus',
    status: 'tersedia',
    donasiOtomatis: false,
  },
  {
    id: 'i2',
    sellerId: 'u1',
    nama: 'Rice Cooker Mini 1,8 L',
    kategori: 'Dapur',
    harga: 120000,
    hargaBaru: 299000,
    lamaPakaianBulan: 18,
    kondisi: 'Bagus',
    deskripsi: 'Masak nasi 2-3 porsi sekali masak. Panci dalamnya masih mulus, kabel aman.',
    jarakM: 500,
    lokasiSerahTerima: 'Kantin fakultas',
    status: 'dipesan',
    donasiOtomatis: false,
  },
  {
    id: 'i3',
    sellerId: 'u2',
    nama: 'Lampu Belajar LED',
    kategori: 'Elektronik',
    harga: 25000,
    hargaBaru: 129000,
    lamaPakaianBulan: 24,
    kondisi: 'Cukup',
    deskripsi: 'Lampu meja hemat listrik, goresan kecil di lengan lampu. Cahaya masih terang.',
    jarakM: 120,
    lokasiSerahTerima: 'Area kos',
    status: 'tersedia',
    donasiOtomatis: true,
  },
  {
    id: 'i4',
    sellerId: 'u5',
    nama: 'Meja Belajar Kayu 120 cm',
    kategori: 'Furnitur',
    harga: 250000,
    hargaBaru: 650000,
    lamaPakaianBulan: 30,
    kondisi: 'Bagus',
    deskripsi: 'Meja belajar kokoh, ada laci kecil. Ada bekas tempelan stiker, mudah dibersihkan.',
    jarakM: 900,
    lokasiSerahTerima: 'Area kos',
    status: 'dipesan',
    donasiOtomatis: false,
  },
  {
    id: 'i5',
    sellerId: 'u3',
    nama: 'Kasur Lipat Single',
    kategori: 'Furnitur',
    harga: 320000,
    hargaBaru: 900000,
    lamaPakaianBulan: 8,
    kondisi: 'Seperti baru',
    deskripsi: 'Kasur lipat busa tebal, jarang dipakai karena pulang kampung. Bisa dilipat jadi sofa.',
    jarakM: 1500,
    lokasiSerahTerima: 'Area kos',
    status: 'tersedia',
    donasiOtomatis: false,
  },
  {
    id: 'i6',
    sellerId: 'u1',
    nama: 'Rak Buku 3 Susun',
    kategori: 'Furnitur',
    harga: 175000,
    hargaBaru: 450000,
    lamaPakaianBulan: 14,
    kondisi: 'Bagus',
    deskripsi: 'Rak kayu ringan, muat sekitar 30 buku. Sudah dibongkar, tinggal pasang baut.',
    jarakM: 700,
    lokasiSerahTerima: 'Perpustakaan',
    status: 'tersedia',
    donasiOtomatis: false,
  },
  {
    id: 'i7',
    sellerId: 'u4',
    nama: 'Kalkulator Ilmiah Casio',
    kategori: 'Lainnya',
    harga: 40000,
    hargaBaru: 185000,
    lamaPakaianBulan: 6,
    kondisi: 'Seperti baru',
    deskripsi: 'Kalkulator ilmiah untuk ujian statistika. Layar jernih, tombol semua normal.',
    jarakM: 250,
    lokasiSerahTerima: 'Perpustakaan',
    status: 'terjual',
    donasiOtomatis: false,
  },
  {
    id: 'i8',
    sellerId: 'u5',
    nama: 'Kulkas Mini 45 L',
    kategori: 'Elektronik',
    harga: 400000,
    hargaBaru: 1200000,
    lamaPakaianBulan: 26,
    kondisi: 'Cukup',
    deskripsi: 'Kulkas dua pintu kecil, dingin masih normal. Seal pintu sudah sedikit longgar.',
    jarakM: 1800,
    lokasiSerahTerima: 'Area kos',
    status: 'tersedia',
    donasiOtomatis: true,
  },
  {
    id: 'i9',
    sellerId: 'u2',
    nama: 'Panci Set 3 in 1',
    kategori: 'Dapur',
    harga: 55000,
    hargaBaru: 175000,
    lamaPakaianBulan: 20,
    kondisi: 'Cukup',
    deskripsi: 'Tiga panci berbagai ukuran, satu tutup kaca sudah retak tipis di pinggir.',
    jarakM: 400,
    lokasiSerahTerima: 'Gerbang kampus',
    status: 'tersedia',
    donasiOtomatis: false,
  },
  {
    id: 'i10',
    sellerId: 'u4',
    nama: 'Kompor Listrik 1 Tungku',
    kategori: 'Dapur',
    harga: 95000,
    hargaBaru: 260000,
    lamaPakaianBulan: 10,
    kondisi: 'Bagus',
    deskripsi: 'Kompor listrik 350 watt, cocok untuk kos tanpa gas. Pengatur suhu masih berfungsi.',
    jarakM: 650,
    lokasiSerahTerima: 'Kantin fakultas',
    status: 'didonasikan',
    donasiOtomatis: true,
  },
  {
    id: 'i11',
    sellerId: 'u1',
    nama: 'Kursi Lipat Santai',
    kategori: 'Furnitur',
    harga: 80000,
    hargaBaru: 240000,
    lamaPakaianBulan: 22,
    kondisi: 'Cukup',
    deskripsi: 'Kursi lipat untuk teras kos. Kain sandaran sedikit pudar tapi rangka kuat.',
    jarakM: 1100,
    lokasiSerahTerima: 'Gerbang kampus',
    status: 'terjual',
    donasiOtomatis: false,
  },
  {
    id: 'i12',
    sellerId: 'u2',
    nama: 'Dispenser Galon Bawah',
    kategori: 'Elektronik',
    harga: 210000,
    hargaBaru: 550000,
    lamaPakaianBulan: 15,
    kondisi: 'Bagus',
    deskripsi: 'Dispenser air dengan galon di bawah, ada keran air panas. Sudah dibersihkan.',
    jarakM: 2000,
    lokasiSerahTerima: 'Area kos',
    status: 'tersedia',
    donasiOtomatis: false,
  },
]))

export const books = denganBukti(denganFoto([
  {
    id: 'b1',
    sellerId: 'u5',
    nama: 'Dasar Pemrograman Python',
    kategori: 'Buku',
    jurusan: 'Informatika',
    semester: 1,
    mataKuliah: 'Algoritma & Pemrograman',
    harga: 45000,
    hargaBaru: 120000,
    lamaPakaianBulan: 6,
    kondisi: 'Bagus',
    deskripsi: 'Buku pegangan semester 1, catatan pensil di beberapa halaman.',
    jarakM: 300,
    lokasiSerahTerima: 'Perpustakaan',
    status: 'tersedia',
    donasiOtomatis: false,
  },
  {
    id: 'b2',
    sellerId: 'u2',
    nama: 'Manajemen Keuangan 1',
    kategori: 'Buku',
    jurusan: 'Manajemen',
    semester: 3,
    mataKuliah: 'Manajemen Keuangan',
    harga: 55000,
    hargaBaru: 150000,
    lamaPakaianBulan: 12,
    kondisi: 'Bagus',
    deskripsi: 'Edisi terbaru, mulus. Ada ringkasan rumus di halaman belakang.',
    jarakM: 450,
    lokasiSerahTerima: 'Kantin fakultas',
    status: 'tersedia',
    donasiOtomatis: false,
  },
  {
    id: 'b3',
    sellerId: 'u4',
    nama: 'Akuntansi Biaya',
    kategori: 'Buku',
    jurusan: 'Akuntansi',
    semester: 4,
    mataKuliah: 'Akuntansi Biaya',
    harga: 70000,
    hargaBaru: 180000,
    lamaPakaianBulan: 5,
    kondisi: 'Seperti baru',
    deskripsi: 'Dibeli semester lalu, tidak sempat dipakai karena dosen ganti referensi.',
    jarakM: 600,
    lokasiSerahTerima: 'Perpustakaan',
    status: 'tersedia',
    donasiOtomatis: false,
  },
  {
    id: 'b4',
    sellerId: 'u3',
    nama: 'Pemasaran Digital Dasar',
    kategori: 'Buku',
    jurusan: 'Bisnis Digital',
    semester: 2,
    mataKuliah: 'Pemasaran Digital',
    harga: 20000,
    hargaBaru: 95000,
    lamaPakaianBulan: 30,
    kondisi: 'Cukup',
    deskripsi: 'Cover depan lecet, isi lengkap. Studi kasusnya masih relevan.',
    jarakM: 250,
    lokasiSerahTerima: 'Gerbang kampus',
    status: 'tersedia',
    donasiOtomatis: true,
  },
  {
    id: 'b5',
    sellerId: 'u1',
    nama: 'Struktur Data & Algoritma',
    kategori: 'Buku',
    jurusan: 'Informatika',
    semester: 2,
    mataKuliah: 'Struktur Data',
    harga: 85000,
    hargaBaru: 220000,
    lamaPakaianBulan: 8,
    kondisi: 'Bagus',
    deskripsi: 'Buku tebal untuk mata kuliah struktur data. Ada stabilo di bab sorting.',
    jarakM: 800,
    lokasiSerahTerima: 'Perpustakaan',
    status: 'tersedia',
    donasiOtomatis: false,
  },
]))

export const requests = [
  {
    id: 'r1',
    buyerId: 'u3',
    namaBarang: 'Kipas angin',
    hargaMaks: 100000,
    catatan: 'Yang penting angin kencang, dekat kampus ya.',
    waktu: '2 jam lalu',
    status: 'terbuka',
  },
  {
    id: 'r2',
    buyerId: 'u4',
    namaBarang: 'Meja belajar lipat',
    hargaMaks: 150000,
    catatan: 'Butuh sebelum minggu depan, kosku dekat gerbang.',
    waktu: '5 jam lalu',
    status: 'terbuka',
  },
  {
    id: 'r3',
    buyerId: 'u2',
    namaBarang: 'Buku Akuntansi Biaya',
    hargaMaks: 75000,
    catatan: 'Edisi mana saja, yang penting lengkap.',
    waktu: '1 hari lalu',
    status: 'terbuka',
  },
  {
    id: 'r4',
    buyerId: 'u5',
    namaBarang: 'Rice cooker mini',
    hargaMaks: 130000,
    catatan: 'Bekas boleh, asalkan masih bisa masak otomatis.',
    waktu: '2 hari lalu',
    status: 'terbuka',
  },
]

export const transactions = [
  {
    id: 't1',
    itemId: 'i4',
    buyerId: 'u1',
    sellerId: 'u5',
    status: 'Kesepakatan',
    metodeBayar: 'QR',
    statusBayar: 'belum',
    dibayarPada: null,
    waktu: 'Baru saja',
    // Sisa penahanan ±20 jam supaya hitung mundur terlihat saat demo.
    holdExpiresAt: Date.now() + 20 * 60 * 60 * 1000,
    riwayat: [{ status: 'Kesepakatan', oleh: 'u1', waktu: Date.now() }],
  },
  {
    id: 't2',
    itemId: 'i2',
    buyerId: 'u3',
    sellerId: 'u1',
    status: 'Bertemu',
    metodeBayar: 'QR',
    statusBayar: 'lunas',
    dibayarPada: Date.now() - 43200000,
    waktu: 'Kemarin',
    riwayat: [
      { status: 'Kesepakatan', oleh: 'u3', waktu: Date.now() - 86400000 },
      { status: 'Bertemu', oleh: 'u3', waktu: Date.now() - 43200000 },
    ],
  },
  {
    id: 't3',
    itemId: 'i11',
    buyerId: 'u4',
    sellerId: 'u1',
    status: 'Selesai',
    metodeBayar: 'QR',
    statusBayar: 'lunas',
    dibayarPada: Date.now() - 250000000,
    waktu: '3 hari lalu',
    riwayat: [
      { status: 'Kesepakatan', oleh: 'u4', waktu: Date.now() - 259200000 },
      { status: 'Bertemu', oleh: 'u4', waktu: Date.now() - 250000000 },
      { status: 'Diserahkan', oleh: 'u1', waktu: Date.now() - 245000000 },
      { status: 'Selesai', oleh: 'u4', waktu: Date.now() - 244000000 },
    ],
  },
]

export const reviews = [
  {
    id: 'v1',
    transactionId: 't3',
    toUserId: 'u1',
    fromUserId: 'u4',
    skor: 5,
    komentar: 'Barang sesuai foto, Kak Agus ramah. Recommended!',
    waktu: '3 hari lalu',
  },
  {
    id: 'v2',
    transactionId: null,
    toUserId: 'u1',
    fromUserId: 'u3',
    skor: 4,
    komentar: 'Harga oke, cuma agak telat datang. Overall puas.',
    waktu: '1 minggu lalu',
  },
  {
    id: 'v3',
    transactionId: null,
    toUserId: 'u1',
    fromUserId: 'u2',
    skor: 5,
    komentar: 'Fast respon, barang dibungkus rapi. Makasih Kak!',
    waktu: '2 minggu lalu',
  },
  {
    id: 'v4',
    transactionId: null,
    toUserId: 'u2',
    fromUserId: 'u1',
    skor: 5,
    komentar: 'Bukunya mulus banget, harganya bersahabat.',
    waktu: '3 minggu lalu',
  },
]

// Percakapan internal (bukan WhatsApp). Satu thread = satu barang + satu pembeli.
export const threads = [
  {
    id: 'th2',
    itemId: 'i2',
    buyerId: 'u3',
    sellerId: 'u1',
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 180000,
  },
  {
    id: 'th1',
    itemId: 'i1',
    buyerId: 'u1',
    sellerId: 'u3',
    createdAt: 'Kemarin',
    updatedAt: 'Kemarin',
  },
]

export const messages = [
  {
    id: 'm3',
    threadId: 'th2',
    senderId: 'u3',
    teks: 'Aku sudah di kantin fakultas. Kita bertemu di dekat pintu masuk, ya?',
    waktu: new Date(Date.now() - 180000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    createdAt: Date.now() - 180000,
    dibaca: false,
  },
  {
    id: 'm1',
    threadId: 'th1',
    senderId: 'u1',
    teks: 'Halo, kipasnya masih ada?',
    waktu: 'Kemarin 19.02',
    dibaca: true,
  },
  {
    id: 'm2',
    threadId: 'th1',
    senderId: 'u3',
    teks: 'Masih ada, Kak. Bisa diambil di gerbang kampus.',
    waktu: 'Kemarin 19.10',
    dibaca: true,
  },
]

export const donationPartners = [
  {
    id: 'p1',
    nama: 'BEM Universitas Negeri Makassar',
    keterangan: 'Distribusi ke mahasiswa baru',
  },
  { id: 'p2', nama: 'HIMA Informatika UNM', keterangan: 'Perpustakaan jurusan' },
  { id: 'p3', nama: 'HIMA Manajemen UNM', keterangan: 'Bazar buku bekas tahunan' },
]
