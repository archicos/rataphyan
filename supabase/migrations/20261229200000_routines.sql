-- Rhythm 0.5: rutinitas, jadwalnya, dan catatan penyelesaiannya.
-- Jalankan sekali di SQL Editor Supabase. Semua berhasil atau semua dibatalkan.
begin;

create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  frequency text not null check (frequency in ('day', 'week', 'month')),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

-- Berlaku mulai `effective_from` sampai ada baris baru. Riwayat lama tidak berubah.
create table public.routine_schedules (
  user_id uuid not null default auth.uid(),
  routine_id uuid not null,
  effective_from date not null,
  -- Tidak aktif berarti rutinitas dihentikan mulai tanggal itu.
  active boolean not null default true,
  -- Harian: hari yang dipilih, 1 = Senin. Mingguan: hari mulainya. Bulanan: tanggal mulainya.
  -- Kosong berarti bebas, hanya untuk mingguan dan bulanan.
  days smallint[] not null default '{}'
    check (array_position(days, null) is null and 1 <= all (days) and 31 >= all (days)),
  primary key (routine_id, effective_from),
  foreign key (routine_id, user_id) references public.routines (id, user_id) on delete cascade
);

-- Tidak ada baris berarti belum ditandai. Streak dihitung dari sini.
create table public.routine_logs (
  user_id uuid not null default auth.uid(),
  routine_id uuid not null,
  period_start date not null,
  status text not null check (status in ('done', 'skipped')),
  marked_at timestamptz not null default now(),
  primary key (routine_id, period_start),
  foreign key (routine_id, user_id) references public.routines (id, user_id) on delete cascade
);

create index on public.routines (user_id);

-- Rutinitas dan jadwal pertamanya dibuat bersama, jadi tidak ada rutinitas tanpa jadwal.
create function public.create_routine(name text, frequency text, effective_from date, days smallint[])
returns uuid language plpgsql set search_path = '' as $$
declare new_id uuid;
begin
  insert into public.routines (name, frequency)
  values (create_routine.name, create_routine.frequency)
  returning id into new_id;
  insert into public.routine_schedules (routine_id, effective_from, days)
  values (new_id, create_routine.effective_from, create_routine.days);
  return new_id;
end $$;
revoke all on function public.create_routine from public, anon;
grant execute on function public.create_routine to authenticated;

-- Setiap baris hanya bisa dibaca dan diubah oleh pemiliknya.
do $$
declare t text;
begin
  foreach t in array array['routines', 'routine_schedules', 'routine_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Hanya pemilik" on public.%I for all to authenticated
         using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

commit;
