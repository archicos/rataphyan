-- Flow 0.2: pos, alokasi bulanan, dan transaksi.
-- Jalankan sekali di SQL Editor Supabase. Semua berhasil atau semua dibatalkan.
begin;

create table public.pockets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  kind text not null check (kind in ('spending', 'saving')),
  -- Bulan pertama saat pos tidak dipakai lagi. Bulan sebelumnya tidak berubah.
  archived_from date check (extract(day from archived_from) = 1),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.subcategories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  pocket_id uuid not null,
  name text not null check (char_length(name) between 1 and 60),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, pocket_id),
  foreign key (pocket_id, user_id) references public.pockets (id, user_id) on delete cascade
);

-- Berlaku mulai `month` sampai ada baris baru di bulan berikutnya.
create table public.month_plans (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  planned_income bigint not null check (planned_income between 0 and 999999999999),
  primary key (user_id, month)
);

-- Sama: berlaku mulai `month`. Isi salah satu, nominal atau persen.
create table public.allocations (
  user_id uuid not null default auth.uid(),
  pocket_id uuid not null,
  month date not null check (extract(day from month) = 1),
  amount bigint check (amount between 0 and 999999999999),
  percent numeric(5, 2) check (percent between 0 and 100),
  primary key (pocket_id, month),
  check (num_nonnulls(amount, percent) = 1),
  foreign key (pocket_id, user_id) references public.pockets (id, user_id) on delete cascade
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  type text not null check (type in ('expense', 'income', 'saving_in', 'saving_out')),
  amount bigint not null check (amount between 1 and 999999999999),
  pocket_id uuid,
  subcategory_id uuid,
  note text not null default '' check (char_length(note) <= 200),
  is_combined boolean not null default false,
  created_at timestamptz not null default now(),
  -- Pemasukan tidak masuk pos. Jenis lain wajib punya pos.
  check ((type = 'income') = (pocket_id is null)),
  check (subcategory_id is null or pocket_id is not null),
  -- Tanpa "on delete": pos yang sudah punya transaksi tidak bisa dihapus.
  foreign key (pocket_id, user_id) references public.pockets (id, user_id),
  foreign key (subcategory_id, pocket_id) references public.subcategories (id, pocket_id)
);

create index on public.subcategories (pocket_id);
create index on public.transactions (user_id, date);
create index on public.transactions (pocket_id);

-- Setiap baris hanya bisa dibaca dan diubah oleh pemiliknya.
do $$
declare t text;
begin
  foreach t in array array['pockets', 'subcategories', 'month_plans', 'allocations', 'transactions']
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
