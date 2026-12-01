# Deploy Estafet ke Vercel

Dokumen ini mencatat langkah deploy frontend Estafet ke Vercel, dengan Supabase tetap
sebagai backend. URL aplikasi hasil deploy sebelumnya di WorkBuddy tetap bisa dipakai
sampai domain baru diuji.

**Status (1 Des 2026):** kode sudah di-push ke
`https://github.com/ernestfeuer/estafet` branch `master` (commit `d8b2c82`).
Repo masih kosong saat push pertama, jadi tidak ada konflik. Langkah berikutnya adalah
impor repo di Vercel.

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

Domain `estafetspace.web.id` saat ini memakai nameserver registrar
**DomainMurah** (`ns3.domainmurah.net`, `ns4.domainmurah.net`) dan belum punya record A.

1. Di Vercel: **Project → Settings → Domains → Add**, masukkan `estafetspace.web.id`.
   Vercel akan menawarkan sekaligus `www.estafetspace.web.id`; tambahkan keduanya.
2. Buka halaman **DNS Records** untuk domain tersebut di Vercel, lalu salin nilai yang
   ditampilkan. Bentuknya:
   - apex `estafetspace.web.id`: record **A** ke IP yang ditampilkan Vercel,
   - `www`: record **CNAME** ke hostname unik project, misalnya
     `xxxxxxxx.vercel-dns-017.com`.

   Jangan menyalin IP/CNAME dari proyek lain. Nilainya bisa berbeda per project dan
   berubah dari waktu ke waktu.
3. Di DomainMurah → **DNS Management** untuk `estafetspace.web.id`, tambahkan record
   yang sama. Hapus record A/AAAA lama yang menunjuk ke hosting lain bila ada.
4. Tunggu propagasi (biasanya 5–30 menit). Cek status di Vercel sampai **Valid
   Configuration** dan sertifikat SSL terbit.
5. Jadikan `estafetspace.web.id` sebagai **Primary Domain**, dan atur
   `www.estafetspace.web.id` untuk **Redirect** ke domain utama.
6. Setelah hijau/aktif, kembali ke Langkah 3 dan ganti **Site URL** Supabase.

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
