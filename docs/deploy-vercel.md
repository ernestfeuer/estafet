# Deploy Estafet ke Vercel

Dokumen ini mencatat langkah deploy frontend Estafet ke Vercel, dengan Supabase tetap
sebagai backend. URL aplikasi hasil deploy sebelumnya di WorkBuddy tetap bisa dipakai
sampai domain baru diuji.

**Status (1 Des 2026):** kode sudah di-push ke
`https://github.com/ernestfeuer/estafet` branch `master`. Deployment Vercel aktif di
`https://estafet-sigma.vercel.app` dan domain `https://www.estafetspace.web.id`
sudah melayani aplikasi (apex redirect 308 ke `www`). Tinggal update Supabase Auth
URL Configuration dan uji login/OAuth di domain baru.

## Ringkasan arsitektur

- **Vercel** hanya menyajikan berkas statis hasil `vite build`.
- **Supabase** tetap menangani database, Auth, Storage, dan Realtime.
- Anggota klien (`anon`/`publishable` key) memang terlihat di browser; perlindungan data
  sepenuhnya bertumpu pada RLS dan RPC `security definer`.

## Berkas yang sudah disiapkan

| Berkas | Fungsi |
| --- | --- |
| `vercel.json` | SPA rewrite, header cache aset, `sw.js` tidak di-cache |
| `.env.example` | Daftar variabel yang harus diisi |
| `npm run build:web` | Build statis murni tanpa `server.cjs` |

`vercel.json` menetapkan `buildCommand: npx vite build` sehingga `dist/server.cjs`
(server khusus WorkBuddy) tidak ikut dibuat, dan folder `dist` hanya berisi aset statis.

## Langkah 1 — Push ke GitHub

Sudah dilakukan. Repo: `https://github.com/ernestfeuer/estafet`

```bash
cd D:/Workbuddy/projects/Estafet
git push -u origin master
```

Untuk update berikutnya cukup:

```bash
git add -A && git commit -m "..." && git push
```

`.env.local`, `node_modules`, `dist`, dan `.smoke` sudah dikecualikan lewat `.gitignore`.

## Langkah 2 — Impor ke Vercel

1. Buka https://vercel.com/new lalu pilih **Import Git Repository**.
2. Pilih `ernestfeuer/estafet`. Jika repo tidak muncul, hubungkan akun GitHub
   `ernestfeuer` ke Vercel lebih dulu lewat **Account Settings → Connected Accounts**.
3. Vercel mendeteksi **Vite** otomatis. Biarkan **Build Command** dan **Output
   Directory** mengikuti `vercel.json` (`npx vite build`, `dist`).
4. Tambahkan **Environment Variables** untuk Production, Preview, dan Development:

| Nama | Nilai |
| --- | --- |
| `VITE_DATA_SOURCE` | `supabase` |
| `VITE_SUPABASE_URL` | `https://meclfdfplixsosvosqks.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | publishable/anon key dari dashboard Supabase |

5. Klik **Deploy**. Hasilnya akan berupa `https://<project>.vercel.app`.

Jangan menambahkan `service_role`, `sb_secret_...`, atau kata sandi database ke Vercel.

## Langkah 3 — Izinkan domain baru di Supabase

Buka:
`https://supabase.com/dashboard/project/meclfdfplixsosvosqks/auth/url-configuration`

Tambahkan ke **Redirect URLs**:

```
https://estafet-sigma.vercel.app/**
https://estafetspace.web.id/**
https://www.estafetspace.web.id/**
```

Biarkan entri lama tetap ada:

```
https://wbapp-thstjt76wklocmqqskjbas.apps.workbuddy.host/**
http://localhost:5173/**
http://localhost:5199/**
```

**Site URL** diisi `https://www.estafetspace.web.id` karena Vercel saat ini
menjadikan `www` sebagai domain Production, sementara apex `estafetspace.web.id`
di-redirect 308 ke `www`. Kalau nanti canonical diubah ke apex, Site URL ikut diubah.
Google Cloud Console tidak perlu diubah karena callback OAuth tetap
`https://meclfdfplixsosvosqks.supabase.co/auth/v1/callback`.

## Langkah 4 — Pasang domain sendiri

Domain `estafetspace.web.id` saat ini memakai nameserver registrar
**DomainMurah** (`ns3.domainmurah.net`, `ns4.domainmurah.net`) dan belum punya record A.
Karena DNS-nya sudah dikelola DomainMurah, **jangan mengubah nameserver**; cukup tambah
record DNS.

1. Pastikan deployment production di Vercel sudah **Ready**.
2. Di Vercel: **Project → Settings → Domains → Add**, masukkan `estafetspace.web.id`.
   Vercel akan menawarkan sekaligus `www.estafetspace.web.id`; tambahkan keduanya.
3. Buka halaman **DNS Records** untuk domain tersebut di Vercel, lalu salin nilai yang
   ditampilkan. Bentuknya:

   | Type | Name | Value | TTL |
   | --- | --- | --- | --- |
   | `A` | `@` | IP yang ditampilkan Vercel | 3600 |
   | `CNAME` | `www` | hostname unik project, mis. `xxxxxxxx.vercel-dns-017.com` | 3600 |

   Jangan menyalin IP/CNAME dari proyek lain atau tutorial lama. Nilainya bisa berbeda
   per project dan berubah dari waktu ke waktu.

4. Login ke **DomainMurah → Domain Saya → estafetspace.web.id → DNS Management**
   (bisa juga berlabel **Kelola DNS** atau **DNS Zone Editor**).
5. Tambahkan dua record dari tabel di atas:
   - Name `@` (atau kosong) untuk apex,
   - Name `www` untuk subdomain.
6. Hapus record lama yang bentrok:
   - `A`/`AAAA` untuk `@` yang menunjuk hosting/parkir lain,
   - `CNAME` untuk `www` yang menunjuk host lain.
   Jangan hapus record `MX` atau `TXT` yang dipakai email/verifikasi.
7. Tunggu propagasi (biasanya 5–30 menit, kadang sampai 1 jam). Cek status di Vercel
   sampai **Valid Configuration** dan sertifikat SSL terbit.
8. Di Vercel, `www.estafetspace.web.id` sudah menjadi domain **Production**, dan
   `estafetspace.web.id` di-redirect 308 ke `www`. Kalau ingin apex menjadi utama,
   ubah redirect di Vercel dan sesuaikan Site URL Supabase.
9. Setelah hijau/aktif, kembali ke Langkah 3 dan ganti **Site URL** Supabase.

Catatan DNS: saat pengecekan, record `A @ 216.198.79.1` hanya muncul di `ns4`
(`103.229.72.219`), sedangkan `ns3` (`103.25.222.114`) sempat mengembalikan
`ENODATA`. Situs tetap dapat diakses lewat resolver yang memakai `ns4`, tetapi
mintalah DomainMurah melakukan resync zona atau hapus lalu tambah ulang record A
agar kedua nameserver konsisten.

Jika Vercel meminta verifikasi kepemilikan, tambahkan record `TXT` bernama `_vercel`
dengan nilai yang ditampilkan Vercel. Record ini tidak menggangu situs.

## Langkah 5 — Uji setelah live

Yang perlu dicek di domain baru:

1. `/`, `/masuk`, `/profil`, `/barang/:id` langsung dapat diakses (tidak 404 saat refresh).
2. Barang tampil dari Supabase, bukan data contoh.
3. Login email/password berhasil.
4. Login Google kembali ke domain baru, bukan `localhost`.
5. Setelah login, halaman tujuan tidak kosong.
6. Upload foto profil dan foto barang berhasil.
7. Chat dan notifikasi realtime masuk tanpa refresh.
8. Service worker tidak menyajikan bundle lama (`Application → Service Workers`).

## Catatan operasional

- **Update berikutnya** cukup `git push`; Vercel membangun ulang otomatis.
- Setiap kali `public/sw.js` diubah, naikkan `CACHE` (misalnya `estafet-v18`) agar
  pengunjung lama tidak tertahan pada bundle lama.
- Link WorkBuddy masih berjalan sebagai server Node terpisah. Keduanya bisa hidup
  berdampingan karena memakai project Supabase yang sama; hanya matikan link WorkBuddy
  bila sudah yakin pindah.
- Konfirmasi email pendaftaran masih aktif (`mailer_autoconfirm=false`). Jika penguji
  ingin langsung masuk tanpa konfirmasi, pakai Google login atau aktifkan Resend.
