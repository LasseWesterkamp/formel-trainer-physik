-- =====================================================================
-- Formel-Trainer Physik – Datenbankschema für Supabase
-- Einmal komplett in den Supabase-SQL-Editor kopieren und auf „Run“ klicken.
-- Das Skript kann gefahrlos mehrmals ausgeführt werden.
-- =====================================================================

-- 1) Fortschritt pro Aufgabe und Modus ---------------------------------
create table if not exists public.progress (
  user_id   uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  task_id   text        not null check (char_length(task_id) between 1 and 64),
  mode      text        not null check (char_length(mode) between 1 and 32),
  solved    boolean     not null default false,
  attempts  integer     not null default 0 check (attempts >= 0),
  wrong     integer     not null default 0 check (wrong >= 0),
  last_at   timestamptz not null default now(),
  primary key (user_id, task_id, mode)
);

-- 2) Fehlertypen-Statistik (Grundlage für das Schwächen-Training) ------
create table if not exists public.error_stats (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  error_type text        not null check (char_length(error_type) between 1 and 32),
  count      integer     not null default 0 check (count >= 0),
  last_at    timestamptz not null default now(),
  primary key (user_id, error_type)
);

-- 3) Einstellungen (Farbschema, zuletzt gewählter Modus …) --------------
create table if not exists public.settings (
  user_id    uuid        primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb       not null default '{}'::jsonb check (pg_column_size(data) < 8192),
  updated_at timestamptz not null default now()
);

-- 4) Row Level Security: jeder sieht und ändert NUR seine eigenen Zeilen --
alter table public.progress    enable row level security;
alter table public.error_stats enable row level security;
alter table public.settings    enable row level security;

drop policy if exists "progress: eigene lesen"    on public.progress;
drop policy if exists "progress: eigene anlegen"  on public.progress;
drop policy if exists "progress: eigene ändern"   on public.progress;
drop policy if exists "progress: eigene löschen"  on public.progress;
create policy "progress: eigene lesen"   on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress: eigene anlegen" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress: eigene ändern"  on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progress: eigene löschen" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "errors: eigene lesen"   on public.error_stats;
drop policy if exists "errors: eigene anlegen" on public.error_stats;
drop policy if exists "errors: eigene ändern"  on public.error_stats;
drop policy if exists "errors: eigene löschen" on public.error_stats;
create policy "errors: eigene lesen"   on public.error_stats for select to authenticated using ((select auth.uid()) = user_id);
create policy "errors: eigene anlegen" on public.error_stats for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "errors: eigene ändern"  on public.error_stats for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "errors: eigene löschen" on public.error_stats for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "settings: eigene lesen"   on public.settings;
drop policy if exists "settings: eigene anlegen" on public.settings;
drop policy if exists "settings: eigene ändern"  on public.settings;
drop policy if exists "settings: eigene löschen" on public.settings;
create policy "settings: eigene lesen"   on public.settings for select to authenticated using ((select auth.uid()) = user_id);
create policy "settings: eigene anlegen" on public.settings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "settings: eigene ändern"  on public.settings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "settings: eigene löschen" on public.settings for delete to authenticated using ((select auth.uid()) = user_id);

-- Nicht angemeldete Besucher (Rolle anon) bekommen gar keinen Zugriff
revoke all on public.progress, public.error_stats, public.settings from anon;
grant select, insert, update, delete on public.progress, public.error_stats, public.settings to authenticated;

-- 5) Sync-Funktion: addiert Versuche atomar (offline geübte Versuche gehen nie verloren,
--    „gelöst“ bleibt gelöst). Läuft mit den Rechten des Aufrufers → RLS gilt auch hier.
create or replace function public.sync_progress(p_items jsonb, p_errors jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  it  jsonb;
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'nicht angemeldet';
  end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) > 2000 or jsonb_array_length(coalesce(p_errors, '[]'::jsonb)) > 100 then
    raise exception 'zu viele Einträge auf einmal';
  end if;

  for it in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    insert into public.progress as p (user_id, task_id, mode, solved, attempts, wrong, last_at)
    values (
      uid,
      it ->> 'task_id',
      it ->> 'mode',
      coalesce((it ->> 'solved')::boolean, false),
      greatest(coalesce((it ->> 'attempts')::int, 0), 0),
      greatest(coalesce((it ->> 'wrong')::int, 0), 0),
      least(coalesce((it ->> 'last_at')::timestamptz, now()), now())
    )
    on conflict (user_id, task_id, mode) do update set
      solved   = p.solved or excluded.solved,
      attempts = p.attempts + excluded.attempts,
      wrong    = p.wrong + excluded.wrong,
      last_at  = greatest(p.last_at, excluded.last_at);
  end loop;

  for it in select * from jsonb_array_elements(coalesce(p_errors, '[]'::jsonb)) loop
    insert into public.error_stats as e (user_id, error_type, count, last_at)
    values (uid, it ->> 'error_type', greatest(coalesce((it ->> 'count')::int, 0), 0), now())
    on conflict (user_id, error_type) do update set
      count   = e.count + excluded.count,
      last_at = now();
  end loop;
end;
$$;

revoke all on function public.sync_progress(jsonb, jsonb) from public, anon;
grant execute on function public.sync_progress(jsonb, jsonb) to authenticated;

-- Kontrolle: Diese Abfrage sollte für alle drei Tabellen „true“ zeigen (RLS aktiv)
select relname as tabelle, relrowsecurity as rls_aktiv
from pg_class
where relname in ('progress', 'error_stats', 'settings') and relnamespace = 'public'::regnamespace;
