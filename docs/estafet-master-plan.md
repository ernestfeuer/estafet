# Estafet — Rencana Induk Penyempurnaan (Gabungan)

> Menggabungkan `Estafet_Rencana_Penyempurnaan (Claude Version).md`, `estafet-final-analysis.md`, dan **hasil hitung ulang kuesioner** dari `Kuesioner Riset Konsumen Estafet (Responses).xlsx`.
> Versi 2.0 · 22 November 2026
> Fokus: apa yang dikerjakan **sekarang**, apa yang **belum bisa**, dan apa yang **harus disiapkan**.

---

## 0. Ringkasan dalam 10 baris

1. Prototipe sudah layak sidang, **belum layak rilis**. Skor prototipe 4,0/5; kesiapan produksi 1,5/5.
2. Data kuesioner sebenarnya **29 responden**, bukan 23. Rinciannya: 20 menjawab bagian pembeli, 9 bagian penjual, **0 menjawab evaluasi konsep versi penjual**.
3. Prioritas nomor satu dari data **bukan chat** (hanya 4/29), tapi **foto + kondisi wajib** (22/29 = 76%).
4. Bug alur paling merusak: "Tanya penjual" langsung mengunci barang jadi `dipesan`. Harus dipisah.
5. Harga disarankan **tidak terlalu tinggi** seperti dugaan awal: 23/29 menilainya wajar. Yang salah adalah **harga buku** (21/27 mau di bawah Rp 90.000, sistem menyarankan Rp 95.000–115.000).
6. Pembeli **takut barang terlalu murah** (23/29 curiga di bawah Rp 75.000). Ini peluang fitur, bukan masalah.
7. Escrow bisa diterima: 28/29 bersedia, **asalkan pembeli tidak kena biaya tambahan** → komisi dari penjual.
8. Verifikasi kampus bisa diterima: 26/29 bersedia, 20 di antaranya menuntut data dihapus setelah verifikasi.
9. Yang bisa dikerjakan **hari ini tanpa akun baru**: 9 perbaikan frontend + kerangka backend + skema database + PWA.
10. Yang **tidak bisa** hari ini: Supabase nyata, auth email, upload foto, pembayaran, push, rilis toko, uji pengguna.

---

## 1. Data kuesioner yang benar

Sumber: Google Forms, 29 respons, diambil 13 November 2026.

### 1.1 Profil responden

| Item | Hasil | n |
|---|---|---:|
| Kuliah di Makassar | 29 ya | 29 |
| Tinggal di kos/kontrakan | 11 (38%) | 29 |
| Tinggal di rumah orang tua/keluarga | 18 (62%) | 29 |
| Jarak ke kampus ≤ 3 km | 18 | 29 |
| Lebih relevan: membeli | 20 | 29 |
| Lebih relevan: menjual/melepas | 9 | 29 |
| Pernah beli barang bekas | 10 ya / 10 tidak | 20 |

> **Implikasi yang harus diakui:** 62% responden tidak tinggal di kos. Framing "barang kos" terlalu sempit. Gunakan **"perlengkapan kuliah & kos"**, dan perlakukan mahasiswa yang tinggal dengan orang tua sebagai segmen pembeli, bukan penjual.

### 1.2 Angka yang mengarahkan prioritas

| Pertanyaan | Hasil | n |
|---|---|---:|
| Minat mencoba Estafet (1–5) | rata-rata **3,86**; skor 4–5 = 20 orang (69%) | 29 |
| Fitur paling dibutuhkan (maks 2) | **Foto & kondisi wajib 22 (76%)** · saran harga 10 · filter jarak 9 · identitas terverifikasi 8 · Papan Dicari 7 · rating 7 · titik temu 4 · **chat 4 (14%)** | 29 |
| Bersedia bayar lewat Estafet | 28 ya (18 "asal tanpa biaya tambahan") · 1 tidak | 29 |
| Bersedia unggah NIM/KTM | 26 ya (20 "jika data dijaga & dihapus") · 3 tidak | 29 |
| Metode bayar paling nyaman | QRIS 15 · tunai/COD 8 · transfer 5 · e-wallet 5 | 20 |
| Penentu pilihan akhir | harga 18 · kondisi 15 · ongkir 8 · rating 6 | 20 |
| Kipas Rp 90.000 (5 km) vs Rp 120.000 (kampus) | **B / kampus 13** · A / 5 km 5 · tidak keduanya 2 | 20 |
| Hampir batal karena | harga berubah 8 · ragu kondisi 7 · **ongkir mahal 7** | 20 |
| Pernah menyesal beli di tempat lain | 15 dari 20 | 20 |
| Tempat yang dibandingkan | Shopee 17 · Tokopedia/TikTok Shop 17 · toko offline 10 · **FB/OLX 1** | 20 |
| Alasan belum pernah beli bekas | takut rusak 8 · takut ditipu 6 · **tidak tahu cari di mana 4** | 20 |

> **Implikasi:** kompetitor sesungguhnya adalah **Shopee/Tokopedia**, bukan OLX. Posisi Estafet harus "melawan ongkir dan ketidakpastian kondisi", bukan "melawan OLX".

### 1.3 Harga: koreksi penting

| Item | Hasil | n |
|---|---|---:|
| Kipas baru Rp 250.000, pakai 1 tahun — harga wajar | 75–99k: 12 · 100–124k: 5 · 125–150k: 9 · 151–175k: 2 · tidak beli: 1 | 29 |
| Buku baru Rp 150.000, pakai 1 semester — harga wajar | <50k: 2 · 50–69k: 7 · **70–89k: 12** · 90–109k: 6 · tidak beli: 2 | 29 |
| Penilaian saran sistem Rp 125.000–150.000 (kipas) | **wajar 23** · terlalu mahal 5 · terlalu murah 1 | 29 |
| Harga di bawah berapa mulai curiga | **<50k: 14 · 50–74,9k: 9** · 75–99,9k: 4 · 100–124,9k: 1 | 29 |

**Kesimpulan yang berbeda dari dokumen Claude:**

- Untuk **kipas**, saran sistem **sudah benar** (79% bilang wajar). Jangan diturunkan drastis.
- Yang salah adalah **buku**: rumus sekarang memberi Rp 95.000–115.000, sementara 21 dari 27 menganggap wajar di bawah Rp 90.000.
- Ada kontradiksi wajar: orang menilai "Rp 125.000–150.000 itu wajar" untuk orang lain, tapi harga tertinggi yang **mereka sendiri** mau bayar lebih rendah. Solusinya bukan menurunkan saran, tapi **menampilkan dua angka**: "wajar" dan "cepat laku".

### 1.4 Bagian penjual (n=9) — dan lubang datanya

| Pertanyaan | Hasil | n |
|---|---|---:|
| Kesulitan saat menjual | **tidak tahu jual di mana 7** · bingung harga 6 · repot bertemu 1 | 9 |
| Cara menentukan harga | kira-kira saja 5 · cek marketplace 3 · lihat harga baru 1 | 9 |
| Yang membatalkan niat jual | pembeli tidak datang 4 · khawatir tidak laku 4 · tawar alot 4 | 9 |
| Barang yang mungkin dilepas | perabot 6 · buku/modul 5 · elektronik kecil 2 | 9 |
| Kapan biasanya menjual | menjelang wisuda 5 · pindah kos 5 · butuh uang 4 · akhir semester 3 | 9 |
| **Evaluasi konsep versi penjual** | **0 jawaban** | **0** |

> **Peringatan untuk sidang:** jangan mengklaim "penjual berminat" atau "komisi X% wajar" — datanya tidak ada. Yang ada hanya **masalah penjual** (bingung harga, tidak tahu tempat jual), dan itu cukup kuat sebagai dasar fitur. Sisanya harus ditandai "perlu validasi lanjutan".

### 1.5 Koreksi terhadap dokumen Claude

| Klaim Claude | Data sebenarnya | Tindakan |
|---|---|---|
| n = 23 | **29** | Perbarui semua slide |
| "12 dari 16" foto & kondisi | **22 dari 29** (76%) | Pakai angka baru — lebih kuat |
| "10 dari 16" kipas < Rp 125.000 | **17 dari 28** | Pakai angka baru |
| "12 dari 16" buku ≤ Rp 89.000 | **21 dari 27** di bawah Rp 90.000 | Pakai angka baru |
| "harga sekarang lebih tinggi dari batas wajar" | **Sebagian salah** — 23/29 bilang saran kipas wajar | Turunkan hanya faktor buku |
| "15 dari 16" bersedia bayar lewat Estafet | **28 dari 29** | Pakai angka baru |
| "13 dari 16" bersedia KTM | **26 dari 29** (20 bersyarat) | Pakai angka baru |
| "3 dari 16" pilih chat | **4 dari 29** | Chat tetap prioritas rendah |
| Penjual n = 7 | **9 riwayat, 0 evaluasi konsep** | Jangan klaim minat penjual |
| CAGR recommerce 11,3% | Belum diverifikasi | Cari sumber primer sebelum masuk slide |

---

## 2. Rencana gabungan: prioritas final

Format: **ID · pekerjaan · sumber · dampak · effort**.

### P0 — wajib sebelum uji pengguna & sidang

| ID | Pekerjaan | Sumber | Dampak | Effort |
|---|---|---|---|---|
| P0-1 | Pisahkan **Tanya** (tidak mengunci) dan **Pesan** (menahan barang 24 jam) | Claude + saya | Memperbaiki logika inti yang sekarang salah | S |
| P0-2 | **Bukti kondisi wajib**: 3 foto (depan, detail, cacat) + kolom kekurangan + checklist fungsi | Claude (22/29) | Menjawab keraguan nomor satu pembeli | M |
| P0-3 | **Status transaksi lengkap** + pembeli yang menekan "Barang diterima" | Claude + saya | Status selesai tidak sepihak | M |
| P0-4 | **Kalibrasi harga buku** + opsi "harga cepat laku" + peringatan harga terlalu murah | Data (21/27, 23/29) | Harga masuk akal; mencegah kesan "barang bermasalah" | S |
| P0-5 | **Uji pengguna 5–8 mahasiswa** + catat task success | Saya + Claude | Satu-satunya bukti yang belum ada | M |
| P0-6 | **Halaman legal**: privasi, syarat, aturan komunitas | Saya | Etika & kepatuhan (UU PDP) | S |
| P0-7 | **Baseline git**: commit seluruh `Estafet/` yang sekarang masih untracked | Temuan repo | Tanpa ini, semua perubahan berisiko hilang | S |

### P1 — kepercayaan & pengalaman

| ID | Pekerjaan | Sumber | Effort |
|---|---|---|---|
| P1-1 | Halaman **Barang Saya** (edit, hapus, tandai terjual) | Saya | M |
| P1-2 | **Favorit** nyata + halaman | Saya | S |
| P1-3 | **Onboarding 3 kartu** (konsep estafet, harga, donasi) | Saya + Claude | S |
| P1-4 | **Empty state** dengan satu aksi utama | Saya | S |
| P1-5 | **IA**: Buku jadi tab/filter, ikon Papan Dicari diganti, teks ≥ 12 px | Claude | S |
| P1-6 | **"Kamu terima Rp X"** setelah harga dipilih (siap komisi) | Claude | S |
| P1-7 | **PWA** (manifest + service worker + ikon) | Claude | S |
| P1-8 | **Chat minimal** (deep link WhatsApp dulu) | Claude + saya | M |
| P1-9 | **Verifikasi kampus** — rancang alurnya, belum bangun | Claude | S |

### P2 — backend & produksi

| ID | Pekerjaan | Effort |
|---|---|---|
| P2-1 | Skema database + RLS + migrasi | M |
| P2-2 | Auth (email/Google) + profil | M |
| P2-3 | CRUD barang + upload foto terkompresi | L |
| P2-4 | Permintaan Papan Dicari + pencocokan | M |
| P2-5 | Transaksi, status, rating dua arah | M |
| P2-6 | Pelaporan + moderasi + admin | L |
| P2-7 | Notifikasi push | M |
| P2-8 | Analitik + crash reporting | S |

### P3 — pertumbuhan

`launch` · `community-marketing` · `referrals` · `pricing` · `ab-testing` · `conversion-tracking` — semua setelah ada pengguna nyata.

---

## 3. Yang bisa dikerjakan sekarang

Tanpa akun baru, tanpa kredensial, tanpa menunggu siapa pun.

### 3.1 Perbaikan produk (frontend React)

| # | Pekerjaan | File yang tersentuh | Estimasi |
|---|---|---|---|
| 1 | Pisahkan Tanya vs Pesan | `AppContext.jsx`, `ItemDetail.jsx`, `Orders.jsx` | 3–4 jam |
| 2 | Status transaksi baru + konfirmasi pembeli | `AppContext.jsx`, `Orders.jsx`, `Stepper.jsx` | 3–4 jam |
| 3 | Form bukti kondisi (3 foto + kekurangan + checklist) | `Sell.jsx`, `dummy.js` | 4–6 jam |
| 4 | Kalibrasi harga buku + "cepat laku" + peringatan terlalu murah | `suggestPrice.js`, `PriceSuggestion.jsx` | 2–3 jam |
| 5 | Buku jadi tab, ikon Papan Dicari, ukuran teks, ruang bawah | `Home.jsx`, `Books.jsx`, `Sell.jsx`, `SideNav.jsx` | 2–3 jam |
| 6 | Barang Saya (edit/hapus/tandai terjual) | `Profile.jsx`, `AppContext.jsx` | 4–6 jam |
| 7 | Favorit nyata + halaman | `AppContext.jsx`, `Profile.jsx` | 2 jam |
| 8 | Onboarding 3 kartu + empty state | `Home.jsx`, `EmptyState.jsx` | 3 jam |
| 9 | PWA (manifest, ikon, service worker) | `index.html`, `public/`, `vite.config.js` | 2–3 jam |

Semua ini **tidak butuh backend**. Data tetap dummy, tapi logikanya benar — dan itu yang dinilai dosen.

### 3.2 Kerangka teknis (bisa ditulis sekarang, dijalankan nanti)

| # | Pekerjaan | Hasil | Estimasi |
|---|---|---|---|
| 10 | **Lapisan data** (`src/lib/repo/`) dengan adapter `localStorage` | Nanti tinggal tambah adapter Supabase, UI tidak berubah | 4–6 jam |
| 11 | **Skema SQL Supabase** + RLS + seed | File `.sql` siap tempel di SQL Editor | 3–4 jam |
| 12 | `.env.example`, `.gitignore`, validasi env | Aman dari kebocoran kunci | 1 jam |
| 13 | **Tracking plan** + logger event lokal | Funnel bisa diukur sejak hari pertama | 2 jam |
| 14 | **Test Playwright** untuk 5 alur utama | Bukti regresi otomatis | 4–6 jam |
| 15 | **Dokumen akademik**: ERD, use case, activity, sequence, PRD, API contract | Artefak sidang | 1–2 hari |
| 16 | **Slide 12–14 halaman** + skrip demo + video cadangan | Bahan presentasi | 1–2 hari |

### 3.3 Sprint 0 — urutan hari ini

```
1. [15 mnt] git add + commit baseline "Estafet/ prototipe awal"
2. [30 mnt] Tulis .env.example, .gitignore, README teknis
3. [3 jam ] P0-1: pisahkan Tanya vs Pesan
4. [3 jam ] P0-4: kalibrasi harga + "cepat laku" + peringatan terlalu murah
5. [2 jam ] P1-5: perbaikan IA kecil (tab Buku, ikon, teks)
6. [2 jam ] P1-7: PWA
7. [1 jam ] Uji manual 8 alur + screenshot ulang
```

Sisanya (P0-2, P0-3, P0-5) masuk hari berikutnya.

---

## 4. Yang belum bisa dikerjakan sekarang

| # | Pekerjaan | Blocker | Yang dibutuhkan | Perkiraan aktif |
|---|---|---|---|---|
| 1 | **Supabase nyata** (DB, auth, storage) | Belum ada project & kunci | Akun Supabase + project + `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` | 10 menit untuk siap |
| 2 | **Auth email produksi** | SMTP default dibatasi | Domain + SMTP (Resend/Postmark) | 1–2 hari |
| 3 | **Upload foto nyata** | Butuh storage bucket + policy | Supabase Storage aktif (#1) | 1 hari |
| 4 | **Chat realtime** | Butuh backend + moderasi | Supabase Realtime (#1) + aturan moderasi | 3–5 hari |
| 5 | **Pembayaran / escrow** | Butuh badan usaha & approval | Akun Midtrans/Xendit, KTP, rekening, verifikasi | 1–3 minggu |
| 6 | **Verifikasi KTM** | Butuh storage privat + review manual | Kebijakan retensi data + admin | 1 minggu |
| 7 | **Push notification** | Butuh project Firebase + build perangkat | Firebase + Capacitor/Expo build | 3–5 hari |
| 8 | **Rilis Play Store** | Akun developer + aturan pengujian | Google Play Console (US$25) + 14 hari closed test untuk akun personal baru | 3–4 minggu |
| 9 | **Rilis App Store** | Akun Apple + perangkat Mac | Apple Developer (US$99/tahun) + Mac | 1–2 bulan |
| 10 | **Domain & hosting** | Belum dibeli | Domain + Vercel/Netlify | 1 jam setelah dibeli |
| 11 | **Uji pengguna 5–8 orang** | Butuh manusia | Jadwal + 5–8 mahasiswa | 2–3 hari |
| 12 | **Moderasi & operasional** | Butuh orang | Admin + SLA + daftar barang terlarang | Berkelanjutan |
| 13 | **Data pasar (CAGR, populasi mahasiswa)** | Butuh sumber primer | Laporan Research and Markets / BPS / PDDikti | 1 hari |

**Aturan yang saya pakai:** kalau sebuah pekerjaan bisa diselesaikan tanpa kredensial pihak ketiga, kerjakan sekarang. Kalau tidak, siapkan kodenya dan tunda eksekusinya.

---

## 5. Kebutuhan yang harus disiapkan

### 5.1 Wajib untuk mulai backend (prioritas tertinggi)

| Kebutuhan | Detail | Biaya | Waktu |
|---|---|---|---|
| **Akun Supabase** | Daftar dengan email/GitHub, buat project region **Southeast Asia (Singapore)** | Gratis | 10 menit |
| **Kunci project** | `Project URL` + `anon public key` dari Settings → API | — | 1 menit |
| **Service role key** | Hanya untuk skrip admin lokal, **jangan** masuk `VITE_` | — | 1 menit |
| **Node.js 20+** | Cek `node -v` | Gratis | — |
| **Git baseline** | Commit seluruh folder `Estafet/` | Gratis | 15 menit |

Setelah empat hal di atas ada, backend MVP bisa jalan hari yang sama.

### 5.2 Dibutuhkan untuk tahap berikutnya

| Kebutuhan | Untuk | Biaya | Kapan |
|---|---|---|---|
| Domain (mis. `estafet.id`) | Hosting, email, QR demo | ±Rp 150–300 rb/tahun | Sebelum rilis beta |
| Vercel / Netlify | Deploy PWA | Gratis | Setelah P0 selesai |
| Firebase project | Push notification | Gratis | Fase mobile |
| Midtrans/Xendit sandbox | Simulasi pembayaran | Gratis (sandbox) | Setelah auth stabil |
| Google Play Console | APK Android | US$25 sekali | Setelah uji pengguna |
| Apple Developer | iOS | US$99/tahun | Opsional |
| Resend / Postmark | Email transaksional | Gratis 3.000/bulan | Saat auth produksi |
| Sentry | Error monitoring | Gratis 5.000 event/bulan | Sebelum beta |
| PostHog | Analitik produk | Gratis 1 juta event/bulan | Sebelum beta |

### 5.3 Bukan uang, tapi paling menentukan

- **5–8 mahasiswa** untuk uji pengguna (2–3 hari).
- **Keputusan brand**: pakai sistem sekarang (lime/forest + Plus Jakarta Sans) **atau** Brand Identity Kit (hijau/Poppins). Pilih satu, jangan campur.
- **Keputusan jalur mobile**: PWA → Capacitor (cepat, untuk sidang) **atau** langsung Expo (native, lebih lama).
- **Keputusan cakupan escrow**: simulasi di prototipe **atau** sandbox Midtrans.

---

## 6. Arsitektur target

```
┌─────────────────────────────────────┐
│  React 18 + Vite (sekarang)         │
│  → PWA (hari ini)                   │
│  → Capacitor APK (setelah sidang)   │
└──────────────┬──────────────────────┘
               │
        ┌──────▼───────┐
        │  src/lib/repo │  ← lapisan data (bisa dikerjakan sekarang)
        └──────┬───────┘
               │
     ┌─────────┴─────────┐
┌────▼─────┐      ┌──────▼────────┐
│ Adapter  │      │ Adapter       │
│ lokal    │      │ Supabase      │
│ (dummy)  │      │ (nanti)       │
└──────────┘      └──────┬────────┘
                         │
              ┌──────────▼──────────┐
              │ Supabase            │
              │ Auth · Postgres     │
              │ Storage · Realtime  │
              │ Row-Level Security  │
              └─────────────────────┘
```

**Mengapa lapisan repo penting:** UI tidak perlu tahu sumber data. Hari ini `localStorage`, besok `supabase.from('items')`. Tidak ada penulisan ulang.

---

## 7. Keamanan: apa yang bisa dikerjakan tanpa backend

| Kontrol | Bisa sekarang? | Catatan |
|---|---|---|
| `.env` tidak masuk git | ✅ | `.gitignore` + `.env.example` |
| Kunci rahasia hanya di server | ✅ | Jangan pernah pakai `VITE_` untuk service role |
| Validasi input form | ✅ | Panjang, tipe, harga > 0 |
| Sanitasi teks bebas | ✅ | React sudah escape; jangan pakai `dangerouslySetInnerHTML` |
| Batas ukuran & tipe file | ✅ | Cek `file.size` dan `file.type` sebelum pratinjau |
| Row-Level Security | ⚠️ tulis sekarang, jalankan nanti | SQL siap, butuh Supabase |
| Rate limiting | ❌ | Butuh backend/edge function |
| Audit log admin | ❌ | Butuh backend |
| Hapus data KTM | ❌ | Butuh storage + kebijakan |

---

## 8. Keputusan yang menahan langkah

| # | Keputusan | Pilihan | Rekomendasi saya |
|---|---|---|---|
| 1 | Identitas visual | Sekarang (lime/forest) vs Brand Identity Kit | **Pertahankan yang sekarang.** Brand kit tidak ada di repo; mengganti berarti rombak 8 layar + 18 screenshot tanpa manfaat validasi. |
| 2 | Jalur mobile | PWA → Capacitor vs Expo | **PWA → Capacitor.** Selesai dalam hitungan hari, cukup untuk sidang dan APK. Expo setelah ada pengguna. |
| 3 | Escrow | Simulasi vs sandbox | **Simulasi.** Sandbox menuntut verifikasi bisnis yang tidak selesai dalam hitungan hari. |
| 4 | Cakupan sidang | Semua fitur vs bukti validasi | **Bukti validasi.** Dosen menilai proses lebih tinggi daripada fitur setengah jadi. |
| 5 | Segmen | "Barang kos" vs "perlengkapan kuliah & kos" | **Perluas ke "perlengkapan kuliah & kos"** — 62% responden tidak tinggal di kos. |

---

## 9. Cara memakai dokumen ini

- **Hari ini:** kerjakan §3.3 Sprint 0.
- **Besok:** P0-2, P0-3, lalu PWA dan uji manual.
- **Minggu ini:** uji pengguna 5–8 orang, catat hasil di tabel §10.
- **Setelah Supabase siap:** §3.2 nomor 10–12 dieksekusi.
- **Sebelum sidang:** §3.2 nomor 15–16.

---

## 10. Lampiran: tabel uji pengguna

| Peserta | Skenario | Berhasil? | Waktu (dtk) | Catatan |
|---|---|---|---|---|
| 1 | Cari kipas terdekat | | | |
| 2 | Pasang iklan rice cooker dengan bukti kondisi | | | |
| 3 | Tanya penjual tanpa mengunci barang | | | |
| 4 | Pesan barang lalu konfirmasi diterima | | | |
| 5 | Pasang permintaan di Papan Dicari | | | |
| 6 | Tawarkan barang ke permintaan | | | |
| 7 | Beri rating setelah transaksi | | | |
| 8 | Donasikan barang ke Estafet Kebaikan | | | |

Target: task success ≥ 80%, waktu pasang iklan < 3 menit, SUS ≥ 70.

---

## 11. Definisi selesai (per tahap)

**Prototipe siap sidang**
- [ ] Tanya dan Pesan terpisah, tidak ada lagi penguncian otomatis
- [ ] Form jual menolak unggahan tanpa 3 foto + kolom kekurangan
- [ ] Harga buku di bawah Rp 90.000 untuk kasus uji
- [ ] Peringatan muncul saat harga di bawah ambang curiga
- [ ] Pembeli bisa menandai "diterima"
- [ ] PWA terpasang di ponsel dan bisa dibuka offline (shell)
- [ ] 8 alur lulus uji manual
- [ ] Hasil uji 5–8 pengguna terdokumentasi

**MVP backend**
- [ ] Auth berjalan, RLS aktif
- [ ] Barang, permintaan, transaksi tersimpan permanen
- [ ] Upload foto terkompresi
- [ ] Tidak ada kunci rahasia di bundle
- [ ] Error terpantau di Sentry

**Siap rilis**
- [ ] Kebijakan privasi & syarat tersedia
- [ ] Moderasi & pelaporan berjalan
- [ ] Tidak ada crash di 20 perangkat
- [ ] Beta tertutup 20–50 mahasiswa selesai
