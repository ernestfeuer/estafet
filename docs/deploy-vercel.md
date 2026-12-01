# Deploy Estafet ke Vercel

Dokumen ini mencatat langkah deploy frontend Estafet ke Vercel, dengan Supabase tetap
sebagai backend. URL aplikasi hasil deploy sebelumnya di WorkBuddy tetap bisa dipakai
sampai domain baru diuji.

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

```bash
cd D:/Workbuddy/projects/Estafet
git push -u origin master
```

Jika belum ada remote:

```bash
git remote add origin https://github.com/<akun>/estafet.git
git push -u origin master
```

`.env.local`, `node_modules`, `dist`, dan `.smoke` sudah dikecualikan lewat `.gitignore`.

## Langkah 2 — Impor ke Vercel

1. Buka https://vercel.com/new lalu pilih **Import Git Repository**.
2. Pilih repo `estafet`. Vercel otomatis mendeteksi Vite.
3. Biarkan **Build Command** dan **Output Directory** mengikuti `vercel.json`.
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
https://<project>.vercel.app/**
https://estafetspace.web.id/**
https://www.estafetspace.web.id/**
```

Biarkan entri lama tetap ada:

```
https://wbapp-thstjt76wklocmqqskjbas.apps.workbuddy.host/**
http://localhost:5173/**
http://localhost:5199/**
```

**Site URL** baru diganti setelah domain utama benar-benar aktif. Google Cloud Console
tidak perlu diubah karena callback OAuth tetap
`https://meclfdfplixsosvosqks.supabase.co/auth/v1/callback`.

## Langkah 4 — Pasang domain sendiri

1. Di Vercel: **Project → Settings → Domains → Add**, masukkan `estafetspace.web.id`.
2. Salin record DNS yang ditampilkan Vercel:
   - apex domain: record `A` ke `76.76.21.21`,
   - `www`: record `CNAME` ke `cname.vercel-dns.com`.

   Angka bisa berubah; selalu pakai nilai yang ditampilkan dashboard Vercel.
3. Pasang record tersebut di pengelola DNS/registrar domain.
4. Tunggu propagasi, lalu di Vercel pilih domain utama (`estafetspace.web.id`) sebagai
   **Primary Domain** dan aktifkan **Redirect** dari `www`.
5. Setelah hijau/aktif, kembali ke Langkah 3 dan ganti **Site URL** Supabase.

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
