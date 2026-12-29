-- Stash 0.3: label dan catatan.
-- Jalankan sekali di SQL Editor Supabase. Semua berhasil atau semua dibatalkan.
begin;

create table public.labels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

-- "Ide" dan "ide" dianggap label yang sama.
create unique index labels_name_key on public.labels (user_id, lower(name));

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 10000),
  label_id uuid,
  pinned boolean not null default false,
  archived_at timestamptz,
  -- Awal hitungan 7 hari sebelum catatan di Inbox ditawarkan untuk ditinjau.
  reviewed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Label dihapus: catatannya tetap ada, tanpa label.
  foreign key (label_id, user_id) references public.labels (id, user_id)
    on delete set null (label_id)
);

create index on public.notes (user_id, created_at);
create index on public.notes (label_id);

-- Setiap baris hanya bisa dibaca dan diubah oleh pemiliknya.
do $$
declare t text;
begin
  foreach t in array array['labels', 'notes']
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
