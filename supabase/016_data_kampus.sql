-- 016 — Langkah pertama onboarding: kelengkapan data kampus tanpa NIM/KTM.
-- Halaman kedua (verifikasi) bisa dilewati, jadi simpan data kampus
-- tidak boleh mengubah status verifikasi.

create or replace function public.simpan_data_kampus(
  p_fakultas text,
  p_jurusan text,
  p_angkatan integer,
  p_kampus text
)
returns profiles
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_profil profiles;
begin
  if auth.uid() is null then
    raise exception 'Kamu harus masuk untuk melengkapi profil' using errcode = '42501';
  end if;
  if p_angkatan is null or p_angkatan not between 1990 and 2100 then
    raise exception 'Angkatan tidak valid' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(p_kampus, ''))) < 3
     or char_length(trim(coalesce(p_jurusan, ''))) < 2 then
    raise exception 'Kampus dan jurusan wajib diisi' using errcode = '22023';
  end if;

  update public.profiles
     set fakultas = nullif(trim(coalesce(p_fakultas, '')), ''),
         jurusan = trim(p_jurusan),
         angkatan = p_angkatan,
         kampus = trim(p_kampus),
         profil_lengkap = true
   where id = auth.uid()
  returning * into v_profil;

  return v_profil;
end;
$$;

grant execute on function public.simpan_data_kampus(text, text, integer, text) to authenticated;
