-- Realtime notifikasi mengikuti RLS: policy SELECT diperlukan agar event
-- postgres_changes dikirim ke pengguna yang bersangkutan.

drop policy if exists "notifikasi_baca" on public.notifikasi;
create policy "notifikasi_baca" on public.notifikasi
  for select to authenticated
  using (user_id = auth.uid());

grant select on public.notifikasi to authenticated;

do $$
begin
  -- Di lingkungan lokal (PGlite) publikasi Supabase tidak ada; lewati.
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'notifikasi'
    ) then
      alter publication supabase_realtime add table public.notifikasi;
    end if;
  end if;
end $$;
