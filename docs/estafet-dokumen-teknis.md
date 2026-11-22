# Estafet — Dokumen Teknis

Versi 1.0 · 22 November 2026
Pendamping `estafet-master-plan.md`. Semua diagram dan kontrak di sini
mengikuti kode yang benar-benar ada di repo ini, bukan rancangan di atas kertas.

## Daftar isi

1. [Ringkasan sistem](#1-ringkasan-sistem)
2. [Aktor dan haknya](#2-aktor-dan-haknya)
3. [ERD](#3-erd)
4. [Use case](#4-use-case)
5. [Activity diagram](#5-activity-diagram)
6. [Sequence diagram](#6-sequence-diagram)
7. [PRD ringkas](#7-prd-ringkas)
8. [Kontrak API](#8-kontrak-api)
9. [Pemetaan aturan kode ↔ database](#9-pemetaan-aturan-kode--database)

---

## 1. Ringkasan sistem

Estafet adalah pasar barang bekas antar mahasiswa satu kampus. Bedanya dengan
marketplace umum ada tiga:

1. **Bukti kondisi wajib.** Penjual tidak bisa menayangkan barang tanpa tiga
   foto (depan, detail, kekurangan) dan pengakuan kondisi tertulis.
2. **Penahanan 24 jam.** Menekan "Pesan" mengunci barang untuk satu pembeli
   selama 24 jam. Bertanya tidak mengunci apa pun.
3. **Serah-terima berstatus.** Empat langkah dengan peran jelas; hanya pembeli
   yang boleh menyatakan transaksi selesai.

Pengguna saat ini: mahasiswa di Makassar, dengan data contoh 5 akun,
6 barang, dan 2 transaksi.

### Batasan versi ini

| Sudah ada | Belum ada |
|---|---|
| Prototipe React + Vite, data di memori | Backend berjalan (skema SQL siap, belum dideploy) |
| Skema database + RLS + RPC teruji | Autentikasi produksi |
| Chat internal di dalam aplikasi | Realtime, unggah foto ke Storage |
| PWA, bisa dibuka offline | Notifikasi push, pembayaran |

---

## 2. Aktor dan haknya

| Aktor | Definisi | Hak utama |
|---|---|---|
| **Tamu** | Belum masuk | Melihat daftar barang tayang, membuka detail |
| **Pembeli** | Mahasiswa yang masuk | Menanyakan barang, memesan (menahan 24 jam), membatalkan sebelum serah-terima, mengonfirmasi "barang diterima", memberi ulasan |
| **Penjual** | Mahasiswa yang memasang barang | Memasang barang + bukti kondisi, menyunting, menandai terjual, menghapus, menandai "barang diserahkan" |
| **Sistem** | Proses otomatis | Membatalkan penahanan yang lewat 24 jam, mengembalikan barang ke `tersedia`, menghitung rating rata-rata |

Satu mahasiswa bisa menjadi pembeli dan penjual sekaligus. Yang dilarang:
menanyakan atau memesan barang miliknya sendiri.

---

## 3. ERD

```mermaid
erDiagram
    PROFILES ||--o{ ITEMS : "memasang"
    PROFILES ||--o{ REQUESTS : "meminta"
    PROFILES ||--o{ FAVORITES : "menyimpan"
    ITEMS ||--o{ ITEM_PHOTOS : "punya"
    ITEMS ||--o{ FAVORITES : "disimpan"
    ITEMS ||--o{ THREADS : "dibicarakan"
    ITEMS ||--o{ TRANSACTIONS : "ditransaksikan"
    THREADS ||--o{ MESSAGES : "berisi"
    TRANSACTIONS ||--o{ TRANSACTION_EVENTS : "mencatat"
    TRANSACTIONS ||--o| REVIEWS : "dinilai"

    PROFILES {
        uuid id PK
        text nama
        text jurusan
        int angkatan
        text kampus
        bool terverifikasi
        numeric rating_rata
        int jumlah_terjual
    }

    ITEMS {
        uuid id PK
        uuid seller_id FK
        text nama
        kategori_barang kategori
        int harga
        int harga_baru
        int lama_pakai_bulan
        kondisi_barang kondisi
        text deskripsi
        text lokasi_serah_terima
        int jarak_m
        bool donasi_otomatis
        status_barang status
        text kekurangan
        bool fungsi_normal
        bool lengkap
        bool pernah_diperbaiki
        text jurusan
        int semester
        text mata_kuliah
    }

    ITEM_PHOTOS {
        uuid id PK
        uuid item_id FK
        slot_foto slot
        text url
    }

    THREADS {
        uuid id PK
        uuid item_id FK
        uuid buyer_id FK
        uuid seller_id FK
    }

    MESSAGES {
        uuid id PK
        uuid thread_id FK
        uuid sender_id FK
        text teks
        bool dibaca
    }

    TRANSACTIONS {
        uuid id PK
        uuid item_id FK
        uuid buyer_id FK
        uuid seller_id FK
        status_transaksi status
        timestamptz hold_expires_at
        text alasan_batal
    }

    TRANSACTION_EVENTS {
        uuid id PK
        uuid transaction_id FK
        status_transaksi status
        uuid oleh FK
        text keterangan
    }

    REVIEWS {
        uuid id PK
        uuid transaction_id FK
        uuid from_user_id FK
        uuid to_user_id FK
        int skor
        text komentar
    }

    REQUESTS {
        uuid id PK
        uuid buyer_id FK
        text nama_barang
        int harga_maks
        text catatan
        text status
    }

    FAVORITES {
        uuid user_id PK
        uuid item_id PK
    }
```

### Catatan desain

- **`kekurangan`, `fungsi_normal`, `lengkap` sengaja nullable.** Null berarti
  penjual belum mengisi. `publish_item()` menolak menayangkan selama masih
  null, sehingga aturan "bukti kondisi wajib" dijaga database.
- **`transaction_events` tidak pernah ditimpa.** Status di `transactions`
  adalah keadaan sekarang; riwayat lengkap ada di tabel peristiwa.
- **Indeks unik parsial** `transactions_aktif_uniq` pada `item_id` dengan
  syarat `status <> 'Dibatalkan'` menjamin satu barang hanya punya satu
  transaksi berjalan, tanpa melarang transaksi lama yang sudah batal.
- **`item_photos` unik pada (`item_id`, `slot`)**, jadi tiga slot tidak bisa
  diisi ganda.

---

## 4. Use case

```mermaid
flowchart LR
    Tamu((Tamu))
    Pembeli((Pembeli))
    Penjual((Penjual))
    Sistem((Sistem))

    UC1([Lihat daftar barang])
    UC2([Cari dan saring barang])
    UC3([Lihat detail + bukti kondisi])
    UC4([Tanya penjual])
    UC5([Pesan barang])
    UC6([Batalkan pesanan])
    UC7([Konfirmasi barang diterima])
    UC8([Beri ulasan])
    UC9([Pasang barang + bukti kondisi])
    UC10([Kelola barang saya])
    UC11([Tandai barang diserahkan])
    UC12([Simpan favorit])
    UC13([Pasang permintaan di Papan Dicari])
    UC14([Batalkan penahanan kedaluwarsa])

    Tamu --> UC1
    Tamu --> UC2
    Tamu --> UC3
    Pembeli --> UC3
    Pembeli --> UC4
    Pembeli --> UC5
    Pembeli --> UC6
    Pembeli --> UC7
    Pembeli --> UC8
    Pembeli --> UC12
    Pembeli --> UC13
    Penjual --> UC9
    Penjual --> UC10
    Penjual --> UC11
    Sistem --> UC14

    UC5 -.->|include| UC3
    UC9 -.->|include| UC3
    UC7 -.->|include| UC11
```

### Skenario utama

| Kode | Nama | Aktor | Prakondisi | Hasil |
|---|---|---|---|---|
| UC-01 | Lihat daftar barang | Tamu | — | Daftar barang `tersedia` tampil |
| UC-02 | Cari dan saring | Tamu | — | Daftar terfilter kata kunci, kategori, jarak, kondisi, urutan |
| UC-03 | Lihat detail | Tamu/Pembeli | Barang ada | Detail + 3 foto bukti kondisi + pengakuan kondisi |
| UC-04 | Tanya penjual | Pembeli | Barang bukan miliknya | Percakapan dibuat, status barang **tidak** berubah |
| UC-05 | Pesan barang | Pembeli | Barang `tersedia`, bukan miliknya | Transaksi `Kesepakatan`, barang `dipesan`, tahan 24 jam |
| UC-06 | Batalkan pesanan | Pembeli/Penjual | Status `Kesepakatan`/`Bertemu` | Transaksi `Dibatalkan`, barang kembali `tersedia` |
| UC-07 | Konfirmasi diterima | Pembeli | Status `Diserahkan` | Transaksi `Selesai`, barang `terjual` |
| UC-08 | Beri ulasan | Pembeli/Penjual | Transaksi `Selesai`, belum menilai | Ulasan tersimpan, rating penerima dihitung ulang |
| UC-09 | Pasang barang | Penjual | — | Barang tayang bila 3 foto + pengakuan kondisi lengkap |
| UC-10 | Kelola barang | Penjual | Barang miliknya | Sunting, tandai terjual, atau hapus |
| UC-11 | Tandai diserahkan | Penjual | Status `Bertemu` | Transaksi `Diserahkan`, menunggu pembeli |
| UC-12 | Simpan favorit | Pembeli | — | Barang masuk daftar Favorit |
| UC-13 | Pasang permintaan | Pembeli | — | Permintaan tampil di Papan Dicari |
| UC-14 | Batalkan kedaluwarsa | Sistem | `hold_expires_at` lewat | Transaksi `Dibatalkan`, barang `tersedia` |

---

## 5. Activity diagram

### 5.1 Memesan barang (alur inti)

```mermaid
flowchart TD
    A([Buka detail barang]) --> B{Barang milik sendiri?}
    B -- Ya --> C[Tampilkan: ini barangmu sendiri]
    C --> Z([Selesai])
    B -- Tidak --> D{Status barang?}
    D -- bukan tersedia --> E[Tombol Pesan nonaktif]
    E --> Z
    D -- tersedia --> F[Pembeli menekan Pesan]
    F --> G{Transaksi aktif sudah ada?}
    G -- Ya, miliknya --> H[Buka pesanan yang ada]
    G -- Ya, milik orang lain --> I[Pesan: sedang dipesan pembeli lain]
    I --> Z
    G -- Tidak --> J[Buat transaksi Kesepakatan]
    J --> K[Barang jadi dipesan, tahan 24 jam]
    K --> L[Catat riwayat: Kesepakatan]
    L --> Z
```

### 5.2 Serah-terima empat langkah

```mermaid
flowchart TD
    A([Transaksi Kesepakatan]) --> B{Siapa yang menekan tombol?}
    B -- Penjual/Pembeli --> C[Tandai sudah bertemu]
    C --> D[Bertemu]
    D --> E{Siapa yang menekan?}
    E -- Pembeli --> F[Ditolak: hanya penjual]
    F --> D
    E -- Penjual --> G[Tandai barang diserahkan]
    G --> H[Diserahkan]
    H --> I{Pembeli menekan tombol Barang diterima?}
    I -- Belum --> J[Menunggu, pembatalan ditutup]
    J --> I
    I -- Ya --> K[Selesai]
    K --> L[Barang jadi terjual]
    L --> M([Pembeli dan penjual saling menilai])
```

### 5.3 Penahanan kedaluwarsa (sistem)

```mermaid
flowchart TD
    A([Timer tiap 10 menit]) --> B[Ambil transaksi Kesepakatan]
    B --> C{hold_expires_at < sekarang?}
    C -- Tidak --> Z([Selesai])
    C -- Ya --> D[Ubah status jadi Dibatalkan]
    D --> E[Catat riwayat: Penahanan 24 jam berakhir]
    E --> F[Barang kembali tersedia]
    F --> Z
```

### 5.4 Pasang barang dengan bukti kondisi

```mermaid
flowchart TD
    A([Isi form jual]) --> B[Unggah 3 foto: depan, detail, kekurangan]
    B --> C[Isi kekurangan + jawab checklist]
    C --> D{Data lengkap?}
    D -- Tidak --> E[Tampilkan bagian yang kurang]
    E --> A
    D -- Ya --> F[Simpan barang status draft]
    F --> G[Publish: periksa 3 foto + pengakuan kondisi]
    G --> H{Lengkap?}
    H -- Tidak --> I[Ditolak database]
    I --> E
    H -- Ya --> J[Barang tayang: tersedia]
    J --> Z([Selesai])
```

---

## 6. Sequence diagram

### 6.1 Memesan barang

```mermaid
sequenceDiagram
    actor P as Pembeli
    participant UI as ItemDetail
    participant Ctx as AppContext
    participant DB as transactions

    P->>UI: tekan "Pesan"
    UI->>Ctx: createOrder(itemId, userId)
    Ctx->>Ctx: cek item.status === 'tersedia'
    alt barang tidak tersedia
        Ctx-->>UI: null
        UI-->>P: "Barang ini sedang tidak tersedia"
    else ada transaksi aktif
        Ctx-->>UI: transaksi milik orang lain
        UI-->>P: "Sedang dipesan pembeli lain"
    else bisa dipesan
        Ctx->>DB: insert status Kesepakatan, hold 24 jam
        Ctx->>Ctx: item.status = 'dipesan'
        Ctx->>DB: catat riwayat Kesepakatan
        Ctx-->>UI: transaksi baru
        UI-->>P: pindah ke halaman Pesanan
    end
```

### 6.2 Tanya penjual (tanpa mengunci barang)

```mermaid
sequenceDiagram
    actor P as Pembeli
    participant UI as ItemDetail
    participant Ctx as AppContext
    participant Chat as ChatSheet

    P->>UI: tekan "Tanya"
    UI->>Ctx: startInquiry(itemId)
    Ctx->>Ctx: cari thread (itemId, buyerId)
    alt sudah ada
        Ctx-->>UI: thread lama
    else belum ada
        Ctx->>Ctx: buat thread baru
        Ctx-->>UI: thread baru
    end
    Note over Ctx: status barang tidak berubah
    UI->>Chat: buka dengan thread
    P->>Chat: tulis pesan, kirim
    Chat->>Ctx: sendMessage(threadId, teks)
    Ctx-->>Chat: pesan tersimpan
    Chat-->>P: pesan tampil di kanan
```

### 6.3 Konfirmasi barang diterima

```mermaid
sequenceDiagram
    actor PJ as Penjual
    actor PB as Pembeli
    participant UI as Orders
    participant Ctx as AppContext
    participant Sys as Sistem

    PJ->>UI: "Barang sudah diserahkan"
    UI->>Ctx: advanceTransaction(id, penjual)
    Ctx->>Ctx: status Bertemu & aktor = penjual
    Ctx-->>UI: status Diserahkan
    UI-->>PJ: "Menunggu pembeli mengonfirmasi"

    PB->>UI: "Barang diterima"
    UI->>Ctx: advanceTransaction(id, pembeli)
    Ctx->>Ctx: status Diserahkan & aktor = pembeli
    Ctx-->>UI: status Selesai
    Ctx->>Sys: item.status = 'terjual'
    UI-->>PB: "Transaksi selesai, beri rating"
```

---

## 7. PRD ringkas

### 7.1 Masalah

Mahasiswa pindahan dan wisudawan membuang barang layak pakai karena tidak ada
saluran jual-beli yang dekat dan tepercaya. Marketplace umum menuntut pengiriman,
sementara barang seperti meja dan kulkas hanya masuk akal diambil sendiri.

Bukti dari survei 29 responden:

- **22 dari 29 (76%)** menjadikan foto kondisi nyata sebagai syarat utama sebelum memesan.
- **21 dari 27** menilai wajar buku Rp 150.000 bekas satu semester di bawah Rp 90.000.
- **23 dari 29** menilai saran harga kipas Rp 125.000–150.000 sudah wajar.
- Hanya **4 dari 29** memilih chat sebagai fitur yang paling mereka butuhkan.
- **62%** responden tidak tinggal di kos.

Angka-angka ini yang menggeser prioritas: bukti kondisi dan harga wajar naik,
chat turun menjadi pelengkap.

### 7.2 Tujuan dan metrik

| Tujuan | Metrik | Target awal |
|---|---|---|
| Pembeli percaya pada kondisi barang | Persentase barang tayang dengan bukti kondisi lengkap | 100% (dipaksa sistem) |
| Harga tidak menakuti pembeli | Persentase barang buku di bawah Rp 90.000 | ≥ 70% |
| Transaksi tuntas tanpa sengketa | Persentase transaksi berakhir `Selesai` | ≥ 60% |
| Barang tidak berakhir di tempat sampah | Jumlah barang yang diestafetkan atau didonasikan | 30 dalam satu semester |

### 7.3 Persona

**Penjual — Bimo, 2021, Bisnis Digital.** Akan wisuda, punya kipas, kasur lipat,
dan rak buku. Tidak punya waktu mengurus pengiriman. Butuh: memasang cepat,
tahu harga wajar, dan tidak ditawar serampangan.

**Pembeli — Nadia, 2023, Manajemen.** Baru masuk kos, butuh meja dan rice cooker.
Takut membeli barang rusak. Butuh: foto apa adanya, tahu kekurangannya, dan
bisa mengambil sendiri di kampus.

### 7.4 Kebutuhan fungsional

| ID | Kebutuhan | Prioritas | Status |
|---|---|---|---|
| F-01 | Pisahkan Tanya (tidak mengunci) dan Pesan (menahan 24 jam) | Wajib | Selesai |
| F-02 | Bukti kondisi wajib: 3 foto + kekurangan + checklist | Wajib | Selesai |
| F-03 | Status transaksi empat langkah, pembeli yang menutup | Wajib | Selesai |
| F-04 | Kalibrasi harga buku, opsi cepat laku, peringatan terlalu murah | Wajib | Selesai |
| F-05 | Halaman legal: privasi dan ketentuan | Wajib | Selesai |
| F-06 | Chat internal tanpa aplikasi pihak ketiga | Tinggi | Selesai |
| F-07 | Favorit dan Barang Saya (sunting, tandai terjual, hapus) | Tinggi | Selesai |
| F-08 | PWA: bisa dipasang dan dibuka offline | Tinggi | Selesai |
| F-09 | Papan Dicari | Sedang | Selesai (prototipe) |
| F-10 | Donasi otomatis setelah 30 hari | Sedang | Prototipe |
| F-11 | Verifikasi kampus | Tinggi | Belum dibangun |
| F-12 | Pembayaran/escrow | Rendah | Di luar cakupan |

### 7.5 Kebutuhan nonfungsional

| Aspek | Ketentuan |
|---|---|
| Ukuran teks minimum | 12 px, area sentuh minimum 44 px |
| Kinerja | Muat awal < 3 detik pada 3G; bundel JS < 300 kB gzip 90 kB |
| Aksesibilitas | Kontras teks ≥ 4.5:1, label `aria` pada tombol ikon |
| Responsif | 360 px sampai 1440 px; navigasi bawah di ponsel, rel samping di desktop |
| Privasi | Tidak melacak lokasi GPS; jarak hanya perkiraan |
| Ketahanan | Halaman utama tetap terbuka saat offline |

### 7.6 Di luar cakupan versi ini

Pembayaran di dalam aplikasi, pengiriman, verifikasi KTM otomatis, notifikasi
push, moderasi otomatis, aplikasi toko resmi, dan pasar primer (barang baru).

---

## 8. Kontrak API

Dua lapis: **RPC** untuk aksi yang mengubah status, dan **tabel** untuk baca-tulis
biasa lewat PostgREST/Supabase. Semua panggilan memakai sesi pengguna
(`auth.uid()`), tidak ada kunci rahasia di klien.

### 8.1 RPC

#### `publish_item(p_item uuid) → items`

Menayangkan barang draft. Melempar galat bila bukti kondisi belum lengkap.

| Galat | Kode | Pesan |
|---|---|---|
| Barang tidak ada | P0002 | `Barang tidak ditemukan` |
| Bukan pemilik | 42501 | `Hanya pemilik barang yang boleh menayangkan` |
| Sudah tayang | P0001 | `Barang sudah pernah ditayangkan` |
| Kondisi kosong | P0001 | `Pengakuan kondisi belum lengkap` |
| Foto < 3 | P0001 | `Butuh 3 foto: depan, detail, dan kekurangan` |

#### `start_inquiry(p_item uuid) → threads`

Membuat atau mengambil percakapan yang sudah ada. **Tidak** mengubah status barang.

| Galat | Kode | Pesan |
|---|---|---|
| Barang draft/tidak ada | P0002 | `Barang tidak tersedia` |
| Barang sendiri | P0001 | `Tidak bisa menanyakan barang sendiri` |

#### `create_order(p_item uuid) → transactions`

Menahan barang 24 jam. Baris barang dikunci (`for update`) supaya dua pembeli
tidak bisa memesan bersamaan.

| Galat | Kode | Pesan |
|---|---|---|
| Tidak tersedia | P0001 | `Barang ini sedang tidak tersedia` |
| Barang sendiri | P0001 | `Tidak bisa memesan barang sendiri` |

Respons:

```json
{
  "id": "4f1c...",
  "item_id": "10ab...",
  "buyer_id": "0000...0001",
  "seller_id": "0000...0003",
  "status": "Kesepakatan",
  "hold_expires_at": "2026-11-23T04:15:00Z",
  "dibuat_pada": "2026-11-22T04:15:00Z"
}
```

#### `advance_transaction(p_trx uuid) → transactions`

| Status sekarang | Aktor yang boleh | Status berikut |
|---|---|---|
| `Kesepakatan` | pembeli atau penjual | `Bertemu` |
| `Bertemu` | penjual saja | `Diserahkan` |
| `Diserahkan` | pembeli saja | `Selesai` |

| Galat | Kode | Pesan |
|---|---|---|
| Bukan peserta | 42501 | `Bukan peserta transaksi ini` |
| Penahanan lewat | P0001 | `Penahanan 24 jam sudah berakhir` |
| Salah peran | 42501 | `Hanya penjual yang menandai barang diserahkan` / `Hanya pembeli yang mengonfirmasi barang diterima` |
| Status final | P0001 | `Status transaksi tidak bisa dimajukan lagi` |

#### `cancel_transaction(p_trx uuid, p_alasan text) → transactions`

| Galat | Kode | Pesan |
|---|---|---|
| Sudah selesai/batal | P0001 | `Transaksi ini sudah selesai` |
| Sudah diserahkan | P0001 | `Barang sudah diserahkan; selesaikan lewat konfirmasi pembeli` |

#### `mark_thread_read(p_thread uuid) → void`

Menandai semua pesan lawan bicara sebagai terbaca. Hanya peserta percakapan.

#### `expire_holds() → int`

Hanya untuk `service_role`, dipanggil cron tiap 10 menit. Mengembalikan jumlah
transaksi yang dibatalkan.

### 8.2 Tabel yang bisa diakses langsung

| Tabel | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | semua | diri sendiri | diri sendiri | — |
| `items` | tayang + milik sendiri | milik sendiri, status `draft` | milik sendiri (kecuali `status`) | milik sendiri tanpa transaksi aktif |
| `item_photos` | bila barang terlihat | pemilik, barang `draft` | — | pemilik |
| `favorites` | milik sendiri | milik sendiri | — | milik sendiri |
| `requests` | semua | milik sendiri | milik sendiri | — |
| `threads` | peserta | pembeli | — | — |
| `messages` | peserta | peserta, `sender_id` = diri | hanya kolom `dibaca` oleh penerima | — |
| `transactions` | peserta | lewat RPC | lewat RPC | — |
| `transaction_events` | peserta | lewat RPC | — | — |
| `reviews` | semua | peserta transaksi `Selesai` | — | — |

### 8.3 Bentuk data untuk klien

Contoh barang lengkap dengan bukti kondisi, seperti yang dipakai `ItemDetail.jsx`:

```json
{
  "id": "10000000-0000-0000-0000-000000000001",
  "seller_id": "00000000-0000-0000-0000-000000000003",
  "nama": "Kipas Angin Meja Cosmos",
  "kategori": "Elektronik",
  "harga": 135000,
  "harga_baru": 250000,
  "lama_pakai_bulan": 12,
  "kondisi": "Bagus",
  "deskripsi": "Kipas angin meja, angin masih kencang dan tidak berisik.",
  "lokasi_serah_terima": "Gerbang kampus",
  "jarak_m": 350,
  "status": "tersedia",
  "kekurangan": "Kisi depan sedikit berdebu, sudah dibersihkan.",
  "fungsi_normal": true,
  "lengkap": true,
  "pernah_diperbaiki": false,
  "foto": {
    "depan": "/produk/1.jpg",
    "detail": "/produk/1.jpg",
    "cacat": "/produk/1.jpg"
  }
}
```

---

## 9. Pemetaan aturan kode ↔ database

| Aturan | Di aplikasi | Di database |
|---|---|---|
| Tanya tidak mengunci barang | `startInquiry()` hanya membuat thread | `start_inquiry()` tidak menyentuh `items.status` |
| Pesan menahan 24 jam | `HOLD_MS` + efek pemeriksaan tiap menit | `hold_expires_at` + `expire_holds()` |
| Hanya pembeli menutup transaksi | `advanceTransaction()` memeriksa peran | `advance_transaction()` melempar galat |
| Bukti kondisi wajib | Validasi form di `Sell.jsx` | `publish_item()` menolak tanpa 3 foto + pengakuan |
| Barang dalam transaksi tidak bisa dihapus | `deleteItem()` memeriksa transaksi aktif | Policy `items_delete` + `restrict` pada FK |
| Harga buku dikoreksi 0,72 | `suggestPrice()` | — (aturan tampilan, bukan data) |
| Satu barang satu transaksi berjalan | `createOrder()` memeriksa transaksi aktif | Indeks unik parsial `transactions_aktif_uniq` |
| Rating rata-rata | Dihitung dari daftar ulasan | Trigger `reviews_rating` |

---

## Lampiran: cara memakai dokumen ini

- **Bab perancangan:** bagian 3–6 (ERD, use case, activity, sequence).
- **Bab kebutuhan:** bagian 7 (PRD).
- **Bab implementasi:** bagian 8–9 (kontrak API dan pemetaan aturan).
- Diagram Mermaid tampil di GitHub, GitLab, Obsidian, VS Code (ekstensi
  Markdown Preview Mermaid), dan bisa diekspor ke PNG lewat <https://mermaid.live>.
