-- Jalankan sebagai pengelola setelah meninjau pesanan lama.
-- Siklus pertama akan membatalkan SEMUA Kesepakatan yang melewati batas.
create extension if not exists pg_cron;

-- Hanya pengelola dan service_role yang perlu menjalankan fungsi ini.
revoke execute on function public.expire_holds() from public, anon, authenticated;
grant execute on function public.expire_holds() to service_role;

do $$
begin
  if exists (
    select 1 from cron.job
    where (jobname = 'expire-holds' and command <> 'select public.expire_holds();')
       or (command ilike '%expire_holds%' and
           (jobname is distinct from 'expire-holds' or username <> current_user))
  ) then
    raise exception 'Periksa jadwal penahanan yang sudah ada sebelum melanjutkan';
  end if;
  perform cron.schedule('expire-holds', '*/10 * * * *', 'select public.expire_holds();');
end;
$$;
