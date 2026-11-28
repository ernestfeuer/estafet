-- Peran admin, buku besar komisi simulasi, dan penyimpanan profil.

alter table public.profiles
  add column if not exists peran text not null default 'mahasiswa'
    check (peran in ('mahasiswa', 'admin'));

-- Pemilik project menjadi admin. Ganti email ini bila pengelola berubah.
update public.profiles p
   set peran = 'admin'
  from auth.users u
 where p.id = u.id
   and lower(u.email) = 'ernestfeuer@gmail.com';

-- ---------------------------------------------------------------------
-- Buku besar komisi. Ini catatan simulasi, bukan uang yang benar-benar
-- diterima. Baris dibuat otomatis saat transaksi berstatus Selesai.
-- ---------------------------------------------------------------------
create table if not exists public.komisi_ledger (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null unique
    references transactions (id) on delete cascade,
  seller_id uuid not null references profiles (id) on delete cascade,
  nama_barang text not null,
  harga integer not null default 0,
  jumlah integer not null default 0 check (jumlah >= 0),
  status text not null default 'tercatat'
    check (status in ('tercatat', 'dicairkan')),
  dibuat_pada timestamptz not null default now()
);

alter table public.komisi_ledger enable row level security;

drop policy if exists komisi_admin_select on public.komisi_ledger;
create policy komisi_admin_select on public.komisi_ledger
  for select to authenticated
  using (
    exists (
      select 1 from public.profiles p
       where p.id = auth.uid() and p.peran = 'admin'
    )
  );

grant select on public.komisi_ledger to authenticated;
revoke insert, update, delete on public.komisi_ledger from anon, authenticated;

create or replace function public.catatan_komisi_selesai()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.status = 'Selesai' and coalesce(new.status_bayar, 'belum') = 'lunas' then
    insert into public.komisi_ledger
      (transaction_id, seller_id, nama_barang, harga, jumlah)
    select new.id, new.seller_id, i.nama, i.harga,
           round(i.harga * 0.05)::integer
      from public.items i
     where i.id = new.item_id
    on conflict (transaction_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists trx_catatan_komisi on public.transactions;
create trigger trx_catatan_komisi
  after update of status on public.transactions
  for each row execute function public.catatan_komisi_selesai();

-- Transaksi yang sudah selesai sebelum migrasi ikut dicatat.
insert into public.komisi_ledger
  (transaction_id, seller_id, nama_barang, harga, jumlah)
select t.id, t.seller_id, i.nama, i.harga, round(i.harga * 0.05)::integer
  from public.transactions t
  join public.items i on i.id = t.item_id
 where t.status = 'Selesai'
   and coalesce(t.status_bayar, 'belum') = 'lunas'
on conflict (transaction_id) do nothing;

-- ---------------------------------------------------------------------
-- Profil yang bisa diubah pengguna sendiri.
-- ---------------------------------------------------------------------
create or replace function public.simpan_profil(
  p_nama text,
  p_jurusan text,
  p_angkatan integer,
  p_kampus text,
  p_avatar text
)
returns profiles
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_profil profiles;
  v_avatar text;
begin
  if auth.uid() is null then
    raise exception 'Kamu harus masuk untuk mengubah profil' using errcode = '42501';
  end if;
  if char_length(trim(coalesce(p_nama, ''))) < 2
     or char_length(trim(p_nama)) > 120 then
    raise exception 'Nama harus antara 2 sampai 120 karakter' using errcode = '22023';
  end if;
  if p_angkatan is null or p_angkatan not between 1990 and 2100 then
    raise exception 'Angkatan tidak valid' using errcode = '22023';
  end if;

  v_avatar := p_avatar;
  if v_avatar not in ('gunung', 'pantai', 'hutan', 'bukit', 'senja') then
    v_avatar := 'gunung';
  end if;

  update public.profiles
     set nama = trim(p_nama),
         jurusan = coalesce(nullif(trim(p_jurusan), ''), '-'),
         angkatan = p_angkatan,
         kampus = coalesce(nullif(trim(p_kampus), ''), ''),
         avatar = v_avatar
   where id = auth.uid()
  returning * into v_profil;

  return v_profil;
end;
$$;

-- ---------------------------------------------------------------------
-- Ringkasan komisi untuk admin saja.
-- ---------------------------------------------------------------------
create or replace function public.admin_komisi()
returns json
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_hasil json;
begin
  if not exists (
    select 1 from public.profiles
     where id = auth.uid() and peran = 'admin'
  ) then
    raise exception 'Hanya admin yang bisa melihat komisi' using errcode = '42501';
  end if;

  select json_build_object(
    'total', coalesce(sum(k.jumlah), 0),
    'jumlah', count(k.id),
    'baris', coalesce(
      json_agg(
        json_build_object(
          'id', k.id,
          'transaksi', k.transaction_id,
          'barang', k.nama_barang,
          'penjual', p.nama,
          'harga', k.harga,
          'komisi', k.jumlah,
          'status', k.status,
          'waktu', k.dibuat_pada
        )
      ) filter (where k.id is not null),
      '[]'::json
    )
  )
  into v_hasil
  from public.komisi_ledger k
  left join public.profiles p on p.id = k.seller_id;

  return v_hasil;
end;
$$;

grant execute on function public.simpan_profil(text, text, integer, text, text) to authenticated;
grant execute on function public.admin_komisi() to authenticated;
revoke execute on function public.catatan_komisi_selesai() from anon, authenticated;
