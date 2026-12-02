# PANDUAN-SUPABASE.md — menyambungkan Estafet ke database sungguhan

Panduan ini ditulis untuk kamu, bukan untuk saya. Ikuti berurutan; totalnya
sekitar 15 menit. Setelah selesai, kirim dua nilai ke saya dan Estafet
berhenti memakai data di memori.

---

## 1. Buat proyek (±3 menit)

1. Buka <https://supabase.com> → **New project**.
2. Isi:
   - **Name**: `estafet`
   - **Database Password**: buat kata sandi kuat, simpan di pengelola kata sandi
   - **Region**: **Southeast Asia (Singapore)** — paling dekat ke Indonesia
   - **Plan**: Free
3. Tunggu ±2 menit sampai status proyek hijau.

Free tier cukup untuk sidang: 500 MB basis data, 1 GB penyimpanan, 50.000
pengguna aktif bulanan.

---

## 2. Ambil dua nilai ini (±1 menit)

**Project Settings → API**:

| Yang dicari | Bentuknya | Kirim ke saya? |
|---|---|---|
| **Project URL** | `https://xxxxx.supabase.co` | ya |
| **publishable / anon key** | `sb_publishable_...` atau `eyJhbGciOi...` | ya |
| `service_role` key | `eyJhbGciOi...` (beda) | **jangan pernah** |
| `sb_secret_...` | kunci rahasia Supabase baru | **jangan pernah** |

Kenapa publishable/anon aman ditaruh di aplikasi: kunci itu hanya berlaku
sejauh policy RLS di `002_rls.sql` dan `011_publik.sql` mengizinkan. Tanpa policy, kunci itu
tidak bisa membaca apa pun. Sebaliknya `service_role` dan `sb_secret_...`
melewati RLS sepenuhnya — kalau salah satu masuk ke bundel browser, seluruh
basis data terbuka.

---

## 3. Jalankan SQL (±5 menit)

Buka **SQL Editor** → **New query**, lalu tempel isi berkas **satu per satu**,
jalankan, baru lanjut ke berkas berikutnya. Urutannya wajib.

| Urutan | Berkas | Isi | Wajib? |
|---|---|---|---|
| 1 | `supabase/001_schema.sql` | 10 tabel, enum, indeks, 3 trigger | ya |
| 2 | `supabase/002_rls.sql` | 23 policy untuk pengguna masuk + 3 fungsi bantu | ya |
| 3 | `supabase/003_functions.sql` | 13 fungsi (RPC transaksi) | ya |
| 4 | `supabase/004_seed.sql` | 5 akun demo, 6 barang, 18 foto, 2 transaksi | opsional |
| 5 | `supabase/005_storage.sql` | bucket `item-photos` + 4 policy | ya |
| 6 | `supabase/006_grants.sql` | hak akses tabel untuk `authenticated` | **ya** kalau tabel dibuat lewat MCP |
| 7 | `supabase/007_status_barang.sql` | RPC ubah status dari Barang Saya | ya |
| 8 | `supabase/008_auth_profile.sql` | profil otomatis untuk pengguna baru email/Google | ya |
| 9 | `supabase/009_pembayaran.sql` | status bayar + RPC `bayar_qr` / `konfirmasi_bayar_qr` | ya |
| 10 | `supabase/010_admin_profil.sql` | peran admin, buku komisi, RPC `simpan_profil` / `admin_komisi` | ya |
| 11 | `supabase/011_publik.sql` | 4 policy SELECT untuk `anon` | ya |

`006_grants.sql` wajib karena tabel yang dibuat di luar SQL Editor Supabase
(termasuk lewat MCP) **tidak** mendapat grant otomatis. Tanpa berkas ini,
policy RLS sudah benar tetapi query tetap ditolak dengan `42501 permission
denied for table ...`.

Catatan penting untuk akun demo: `004_seed.sql` sudah diperbarui supaya
kolom teks Auth tidak berisi `NULL` dan setiap akun mendapat baris
`auth.identities`. Tanpa dua hal itu, tombol masuk gagal dengan
`500 Database error querying schema`. Kalau project sudah berisi data,
**jangan menjalankan ulang berkas 004** — pesan contohnya bisa ganda.

### Kalau langkah 4 gagal

Supabase versi baru kadang menolak `insert` ke `auth.users`. Kalau muncul
galat di bagian A:

1. Buka **Authentication → Users → Add user**, buat 5 akun ini dengan kata
   sandi `estafet123`, dan centang *Auto Confirm User*:
   `agus@estafet.demo`, `nadia@estafet.demo`, `bimo@estafet.demo`,
   `kirana@estafet.demo`, `daffa@estafet.demo`
2. Jalankan ulang **hanya bagian B** dari `004_seed.sql` (mulai dari
   `insert into profiles`).
3. Kalau id pengguna berbeda dari yang ada di berkas, ganti dulu id di
   bagian B, atau kirim daftar id-nya ke saya — saya sesuaikan.

### Cara memastikan berhasil

Jalankan di SQL Editor:

```sql
select count(*) as tabel from information_schema.tables
 where table_schema = 'public';          -- harus 10

select count(*) as policy from pg_policies
 where schemaname = 'public';            -- harus 28

select count(*) as fungsi from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public';             -- harus 19

select count(*) as barang from items;    -- 6 kalau seed dijalankan
```

---

## 4. Kirim ke saya

Cukup dua baris:

```
URL   : https://xxxxx.supabase.co
ANON  : eyJhbGciOi...
```

Jangan kirim `service_role`, jangan kirim kata sandi basis data.

---

## 5. Yang saya kerjakan setelah itu

| Langkah | Berkas | Hasil yang terlihat |
|---|---|---|
| 1 | `npm i @supabase/supabase-js`, `.env.local` | aplikasi bisa bicara ke server |
| 2 | `src/lib/repo/supabase.js` | metode sama: `pesan`, `majukan`, `batal`, `publish` |
| 3 | `src/context/AppContext.jsx` | aksi jadi async, data dimuat dari server |
| 4 | `src/pages/Masuk.jsx` | layar masuk + daftar email, dan tombol Google |
| 5 | `src/pages/AuthCallback.jsx` | halaman balikan OAuth, termasuk tukar kode PKCE |
| 6 | `supabase/008_auth_profile.sql` | profil otomatis untuk pengguna baru |
| 7 | unggah foto ke bucket `item-photos` | tiga foto kondisi benar-benar tersimpan |
| 8 | deploy ulang | link baru yang memakai data sungguhan |

Setelah tersambung, uji yang sudah ada tetap dipakai sebagai penjaga:
16/16 pemeriksaan browser, 25/25 aturan, 8/8 Barang Saya. Kalau ada yang
merah, berarti penyambungannya salah — bukan aturannya.

---

## 6. Yang berubah, dan yang tidak

**Berubah:** data tidak lagi hilang saat halaman dimuat ulang; dua orang di
perangkat berbeda melihat barang yang sama; foto tersimpan di server.

**Tidak berubah:** tampilan, alur, dan aturan. Tiga langkah status tetap
dijaga peran, penahanan tetap 24 jam, bukti kondisi tetap wajib — sekarang
ditegakkan basis data, bukan hanya layar.

**Batas free tier yang perlu diketahui:** proyek free tier diistirahatkan
setelah 7 hari tanpa aktivitas. Untuk sidang, buka aplikasinya sehari
sebelumnya supaya proyeknya bangun.

---

## 7. Login Google dan catatan keamanan

### Yang sudah ada di kode

- Halaman masuk punya dua mode: **Masuk** dan **Daftar** dengan email + kata
  sandi minimal 6 karakter.
- Tombol **Lanjut dengan Google** memanggil
  `supabase.auth.signInWithOAuth({ provider: 'google' })` dengan
  `redirectTo: <origin aplikasi>/auth/callback`.
- `/auth/callback` menukar `?code=...` menjadi sesi bila Supabase memakai
  alur PKCE, lalu mengalihkan ke beranda.
- `008_auth_profile.sql` membuat baris `profiles` otomatis saat pengguna
  baru dibuat, termasuk pengguna Google.
- Tombol akun demo **disembunyikan** di build produksi. Untuk sidang,
  aktifkan sengaja dengan `VITE_TAMPIL_DEMO=true` di `.env.local`.

### Yang harus kamu klik di Google Cloud dan Supabase

1. Buka <https://console.cloud.google.com/apis/credentials> → buat
   **OAuth client ID** dengan tipe **Web application**.
2. Di *Authorized JavaScript origins*, tambahkan
   `http://localhost:5199` dan `http://127.0.0.1:5199`. Nanti setelah
   deploy tambahkan origin domain/application link.
3. Di *Authorized redirect URIs*, tambahkan callback Supabase:
   `https://meclfdfplixsosvosqks.supabase.co/auth/v1/callback`
   — salin persis dari halaman provider Google di Supabase bila berbeda.
4. Di Supabase buka **Authentication → Sign In / Providers** (di sidebar
   grup *Configuration*). **Jangan** pakai menu *OAuth Server*: menu itu
   membuat Supabase menjadi identity provider bagi aplikasi lain, bukan
   untuk login Google ke Estafet.
5. Di daftar *Sign In / Providers*, klik **Google**, aktifkan provider,
   lalu tempel **Client ID** dan **Client Secret** dari Google Cloud.
   Simpan. Jika tertulis *Callback URL*, pastikan nilainya sama persis
   dengan langkah 3.
6. Masih di Supabase, buka **Authentication → URL Configuration**.
   Isi **Site URL** dengan `http://localhost:5199` saat uji lokal, lalu
   tambahkan ke **Redirect URLs**:
   - `http://localhost:5199/auth/callback`
   - `https://<domain-deploy>/auth/callback` (nanti setelah publish)
   
   Tanpa ini Supabase akan menolak pengalihan balik.
7. Kalau email baru tetap tidak bisa masuk, cek apakah *Confirm email*
   aktif. Supabase akan mengirim tautan verifikasi sebelum sesi dibuat.
8. Jika setelah Google login malah kembali ke halaman masuk: halaman
   `/auth/callback` sekarang menunggu sesi benar-benar tersimpan sebelum
   mengalihkan. Pastikan build terbaru dipakai (`index-Djrjf80Z.js` atau
   lebih baru) dan service worker di-refresh sekali. Penyebabnya bukan
   *Callback URL for OAuth*—kolom itu harus tetap Supabase.

### Pembayaran QR simulasi

- Halaman **Pesanan** menampilkan QRIS contoh (`src/assets/qr-payment.webp`)
  sebagai kode pembayaran. QRIS ini hanya untuk simulasi, bukan gateway
  pembayaran Estafet — jangan dipakai untuk transfer uang sungguhan.
- Pembeli menekan **Saya sudah bayar**; penjual melihat tagihan lalu menekan
  **Konfirmasi pembayaran**. Status Kesepakatan → Bertemu baru bisa dijalankan
  setelah konfirmasi penjual.
- Komisi 5% yang ditampilkan di sisi penjual hanya simulasi, bukan biaya
  yang benar-benar dipungut.
- Data demo sengaja disimpan dengan `status_bayar = 'belum'` pada transaksi
  Meja Belajar Kayu 120 cm supaya alur QR bisa dicoba.
- Uji otomatis: `node tools/smoke/estafet-pembayaran.cjs` dari `D:/Workbuddy`.

### Admin dan edit profil

- Pemilik project (`ernestfeuer@gmail.com`) mendapat `peran = 'admin'` lewat
  `010_admin_profil.sql`. Admin melihat menu **Admin** di navigasi.
- Halaman `/admin` menampilkan total dan rincian `komisi_ledger`. Ini catatan
  simulasi, bukan uang yang benar-benar diterima atau masuk rekening.
- Baris komisi dibuat otomatis oleh trigger saat transaksi berstatus `Selesai`
  dan pembayaran `lunas`. Nominalnya 5% dari harga barang.
- Pengguna bisa mengubah nama, jurusan, angkatan, kampus, dan ilustrasi profil
  lewat `/profil/edit`. Semua lewat RPC `simpan_profil` yang memeriksa sesi.
- Admin sungguhan bisa diuji dengan akun Google pemilik; untuk uji otomatis,
  akun demo sementara diberi peran admin lalu dikembalikan setelahnya.

### Alur jelajah dulu, login saat dibutuhkan

- Pengunjung tanpa akun bisa membuka beranda, detail barang, Buku, Papan
  Dicari, dan halaman legal. `011_publik.sql` memberi hak baca terbatas untuk
  peran `anon`.
- Halaman `/jual`, `/pesanan`, `/profil`, `/favorit`, `/barang-saya`, dan
  `/admin` tetap meminta login.
- Aksi **Tanya, Pesan, Favorit, Jual, dan Ajukan Permintaan** juga meminta
  login lewat `/masuk?redirect=<halaman asal>`. Setelah berhasil, pengguna
  kembali ke halaman tersebut.
- Data privat (transaksi, chat, favorit, ulasan) tidak diminta saat belum
  ada sesi, jadi tidak ada galat 401 di konsol.
- Uji otomatis: `node tools/smoke/estafet-publik.cjs` dari `D:/Workbuddy`.

### Yang sudah dijaga server, bukan cuma tampilan

- Semua 10 tabel memakai RLS. `service_role` dan `sb_secret_...` **tidak**
  pernah dikirim ke browser; yang ada hanya publishable key.
- Fungsi `security definer` memakai `search_path` tetap, dan RPC yang
  mengubah transaksi hanya diberikan ke `authenticated`.
- Kolom `items.status`, status transaksi, dan isi pesan tidak bisa diubah
  langsung dari klien — lewat RPC yang memeriksa peran dan waktu.
- Upload foto Storage hanya boleh masuk folder `{user_id}/...`.
- Chat hanya bisa dibaca oleh pembeli dan penjual pada thread yang sama.

### Yang masih perlu kamu ingat

- Akun demo memakai kata sandi yang sama. Jangan aktifkan
  `VITE_TAMPIL_DEMO` di link publik yang dibagikan bebas.
- Tambahkan *rate limit* / CAPTCHA di Supabase bila aplikasi menerima
  pendaftaran massal; paket free menyediakan perlindungan dasar, bukan
  pengganti kebijakan anti-spam.
- Untuk transaksi uang sungguhan, jangan simpan nomor rekening atau bukti
  transfer di chat tanpa enkripsi tambahan. Estafet saat ini mencatat
  status serah-terima, bukan memproses pembayaran.

---

## 8. MCP Supabase untuk assistant (opsional, sudah dipasang)

MCP menghubungkan **assistant** ke proyek Supabase, bukan menghubungkan
aplikasi. Jadi ini alat bantu untuk memeriksa tabel, menjalankan SQL, dan
mendiagnosis masalah — bukan pengganti langkah 5 di atas.

Berkas konfigurasi: `C:\Users\Advan\.workbuddy-ai\mcp.json`

```json
{
  "mcpServers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp?project_ref=meclfdfplixsosvosqks&features=database%2Cdocs"
    }
  }
}
```

Yang sudah dijaga:

- **`project_ref`** → hanya proyek `meclfdfplixsosvosqks` yang bisa diakses,
  bukan semua proyek dalam akun.
- **`features=database,docs`** → tidak ada akses ke tagihan, anggota tim, atau
  pengaturan akun.
- **Tanpa `read_only`** → mode tulis dipilih supaya migration bisa diterapkan
  lewat MCP. Karena itu, tetap minta konfirmasi sebelum ada perintah
  `DROP`, `TRUNCATE`, atau penghapusan baris massal.

Langkah mengaktifkan:

1. Buka pengelola connector di WorkBuddy (pojok kanan atas), masuk ke entri
   MCP kustom, klik **Trust** pada `supabase`.
2. Saat diminta, setujui login OAuth Supabase dengan akun yang memiliki
   proyek ini. Tidak perlu membuat Personal Access Token.
3. Konfigurasi baru **tidak aktif otomatis** — sampai tombol Trust ditekan,
   assistant belum bisa memanggil tool Supabase.

Aturan keamanan: jangan pernah menaruh `sb_secret_...`, `service_role`, atau
kata sandi basis data ke dalam chat, URL, atau argumen tool. Untuk aplikasi,
cukup publishable key yang dikirim lewat `.env.local`.
