// Data lokal untuk mode demo Estafet.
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

export { items, books } from './katalogDemo.js'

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
    itemId: 'i10',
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
