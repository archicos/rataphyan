-- Flow 0.6: biaya tetap dan target tabungan. Tabel yang sudah ada tidak diubah.
-- Jalankan sekali di SQL Editor Supabase. Semua berhasil atau semua dibatalkan.
begin;

-- Templat transaksi yang diusulkan setiap bulan.
create table public.recurring_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  type text not null check (type in ('expense', 'income', 'saving_in')),
  amount bigint not null check (amount between 1 and 999999999999),
  pocket_id uuid,
  subcategory_id uuid,
  -- Tanggal biasanya. 31 berarti hari terakhir di bulan yang lebih pendek.
  day smallint not null check (day between 1 and 31),
  -- Bulan pertama yang diusulkan.
  start_month date not null check (extract(day from start_month) = 1),
  created_at timestamptz not null default now(),
  unique (id, user_id),
  check ((type = 'income') = (pocket_id is null)),
  check (subcategory_id is null or pocket_id is not null),
  foreign key (pocket_id, user_id) references public.pockets (id, user_id),
  foreign key (subcategory_id, pocket_id) references public.subcategories (id, pocket_id)
);

-- Satu templat hanya bisa dicatat atau dilewati sekali per bulan.
create table public.recurring_entries (
  user_id uuid not null default auth.uid(),
  item_id uuid not null,
  month date not null check (extract(day from month) = 1),
  -- Kosong berarti dilewati. Transaksinya dihapus: barisnya ikut hilang dan usulannya muncul lagi.
  transaction_id uuid unique references public.transactions (id) on delete cascade,
  primary key (item_id, month),
  foreign key (item_id, user_id) references public.recurring_items (id, user_id) on delete cascade
);

create table public.savings_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  pocket_id uuid not null,
  amount bigint not null check (amount between 1 and 999999999999),
  opening_balance bigint not null default 0 check (opening_balance between 0 and 999999999999),
  start_date date not null,
  deadline date not null,
  created_at timestamptz not null default now(),
  check (deadline > start_date),
  foreign key (pocket_id, user_id) references public.pockets (id, user_id)
);

create index on public.recurring_items (user_id);
create index on public.recurring_items (pocket_id);
create index on public.savings_targets (user_id);
create index on public.savings_targets (pocket_id);

-- Setoran yang sama tidak boleh dihitung di dua target.
create function public.check_target_overlap() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1 from public.savings_targets other
    where other.pocket_id = new.pocket_id and other.id <> new.id
      and other.start_date <= new.deadline and other.deadline >= new.start_date
  ) then
    raise exception 'target_overlap' using errcode = '23P01';
  end if;
  return new;
end $$;

create trigger check_target_overlap before insert or update on public.savings_targets
for each row execute function public.check_target_overlap();

-- Transaksi dan tandanya disimpan bersama, jadi menekan dua kali tidak mencatat dua kali.
create function public.record_recurring(item uuid, for_month date, paid_on date, paid_amount bigint)
returns uuid language plpgsql set search_path = '' as $$
declare new_id uuid;
begin
  insert into public.transactions (date, type, amount, pocket_id, subcategory_id, note)
  select paid_on, type, paid_amount, pocket_id, subcategory_id, name
  from public.recurring_items where id = item
  returning id into new_id;
  if new_id is null then
    raise exception 'recurring_not_found' using errcode = 'P0002';
  end if;
  insert into public.recurring_entries (item_id, month, transaction_id) values (item, for_month, new_id);
  return new_id;
end $$;
revoke all on function public.record_recurring from public, anon;
grant execute on function public.record_recurring to authenticated;

-- Setiap baris hanya bisa dibaca dan diubah oleh pemiliknya.
do $$
declare t text;
begin
  foreach t in array array['recurring_items', 'recurring_entries', 'savings_targets']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
  foreach t in array array['recurring_items', 'savings_targets']
  loop
    execute format(
      'create policy "Hanya pemilik" on public.%I for all to authenticated
         using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
create policy "Hanya pemilik" on public.recurring_entries for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (transaction_id is null or exists (select 1 from public.transactions t where t.id = transaction_id))
  );

commit;
