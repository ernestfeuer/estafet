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
| **anon / public key** | `eyJhbGciOi...` (panjang) | ya |
| `service_role` key | `eyJhbGciOi...` (beda) | **jangan pernah** |

Kenapa `anon` aman ditaruh di aplikasi: kunci itu hanya berlaku sejauh
**23 policy RLS** di `002_rls.sql` mengizinkan. Tanpa policy, kunci itu tidak
bisa membaca apa pun. Sebaliknya `service_role` melewati RLS sepenuhnya —
kalau kunci itu masuk ke bundel browser, seluruh basis data terbuka.

---

## 3. Jalankan SQL (±5 menit)

Buka **SQL Editor** → **New query**, lalu tempel isi berkas **satu per satu**,
jalankan, baru lanjut ke berkas berikutnya. Urutannya wajib.

| Urutan | Berkas | Isi | Wajib? |
|---|---|---|---|
| 1 | `supabase/001_schema.sql` | 10 tabel, enum, indeks, 3 trigger | ya |
| 2 | `supabase/002_rls.sql` | 23 policy + 3 fungsi bantu | ya |
| 3 | `supabase/003_functions.sql` | 13 fungsi (RPC transaksi) | ya |
| 4 | `supabase/004_seed.sql` | 5 akun demo, 6 barang, 18 foto, 2 transaksi | opsional |
| 5 | `supabase/005_storage.sql` | bucket `item-photos` + 4 policy | ya |
| 6 | `supabase/006_grants.sql` | hak akses tabel untuk `authenticated` | **ya** kalau tabel dibuat lewat MCP |
| 7 | `supabase/007_status_barang.sql` | RPC ubah status dari Barang Saya | ya |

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
 where schemaname = 'public';            -- harus 23

select count(*) as fungsi from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public';             -- harus 13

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
| 4 | `src/pages/Masuk.jsx` | layar login email + kata sandi |
| 5 | unggah foto ke bucket `item-photos` | tiga foto kondisi benar-benar tersimpan |
| 6 | deploy ulang | link baru yang memakai data sungguhan |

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

## 7. MCP Supabase untuk assistant (opsional, sudah dipasang)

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
