-- Rhythm 0.4: tugas dan riwayat perpindahannya.
-- Jalankan sekali di SQL Editor Supabase. Semua berhasil atau semua dibatalkan.
begin;

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  details text not null default '' check (char_length(details) <= 10000),
  kind text not null default 'task' check (kind in ('task', 'goal', 'event')),
  scope text not null check (scope in ('day', 'week', 'month')),
  -- Tanggalnya, hari Senin minggunya, atau tanggal 1 bulannya.
  period_start date not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'ongoing', 'completed', 'cancelled')),
  event_time time,
  weekend boolean not null default false,
  source_note_id uuid references public.notes (id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (scope <> 'week' or extract(isodow from period_start) = 1),
  check (scope <> 'month' or extract(day from period_start) = 1),
  -- Acara selalu punya tanggal. Hanya acara yang punya jam.
  check (kind <> 'event' or scope = 'day'),
  check (event_time is null or kind = 'event'),
  check (not weekend or scope = 'week')
);

create table public.task_moves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  task_id uuid not null,
  from_scope text not null,
  from_start date not null,
  to_scope text not null,
  to_start date not null,
  moved_at timestamptz not null default now(),
  foreign key (task_id, user_id) references public.tasks (id, user_id) on delete cascade
);

create index on public.tasks (user_id, period_start);
create index on public.tasks (source_note_id);
create index on public.task_moves (task_id);
create index on public.task_moves (user_id, from_start);

-- Riwayat ditulis oleh database, jadi perpindahan tidak mungkin tersimpan tanpa riwayatnya.
create function public.record_task_move() returns trigger
language plpgsql set search_path = '' as $$
begin
  insert into public.task_moves (user_id, task_id, from_scope, from_start, to_scope, to_start)
  values (new.user_id, new.id, old.scope, old.period_start, new.scope, new.period_start);
  return null;
end $$;

create trigger record_task_move after update on public.tasks
for each row when ((old.scope, old.period_start) is distinct from (new.scope, new.period_start))
execute function public.record_task_move();

-- Setiap baris hanya bisa dibaca dan diubah oleh pemiliknya.
alter table public.tasks enable row level security;
alter table public.task_moves enable row level security;
create policy "Hanya pemilik" on public.tasks for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Hanya pemilik" on public.task_moves for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.tasks, public.task_moves from anon, authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
-- Riwayat hanya bisa ditambah, tidak bisa diubah.
grant select, insert on public.task_moves to authenticated;

commit;
