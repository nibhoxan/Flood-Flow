-- =============================================================================
-- Flood Flow database setup for Supabase
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- It is safe to run again: it only creates what is missing.
-- =============================================================================

-- ---------- Profiles (one row per signed-up person) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null default '',
  email       text not null default '',
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now()
);

-- Is the signed-in person an admin? (security definer avoids RLS recursion)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Create a profile automatically whenever someone signs up. Everyone starts as 'user'.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- People cannot make themselves admin: only admins may change a role.
create or replace function public.guard_profile_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is null when you run SQL yourself in the Supabase dashboard (allowed).
  if new.role is distinct from old.role and auth.uid() is not null then
    if not public.is_admin() then
      raise exception 'Only admins can change roles';
    end if;
    if old.id = auth.uid() then
      raise exception 'You cannot change your own role';
    end if;
  end if;
  new.email := old.email;
  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ---------- Reports ----------
create table if not exists public.reports (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  location     text not null check (char_length(location) between 2 and 200),
  coords       jsonb,
  pin          jsonb,
  description  text not null check (char_length(description) between 10 and 2000),
  severity     text not null check (severity in ('low', 'medium', 'high')),
  photo_url    text,
  status       text not null default 'pending' check (status in ('pending', 'review', 'approved', 'rejected')),
  status_note  text not null default '',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists reports_status_idx on public.reports (status, created_at desc);
create index if not exists reports_user_idx on public.reports (user_id, created_at desc);

-- ---------- Official alerts and road closures ----------
create table if not exists public.alerts (
  id          uuid primary key default gen_random_uuid(),
  level       text not null check (level in ('low', 'medium', 'high')),
  title       text not null,
  place       text not null,
  detail      text not null,
  x           int not null,
  y           int not null,
  created_by  uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);

create table if not exists public.closures (
  id          uuid primary key default gen_random_uuid(),
  road        text not null,
  place       text not null,
  status      text not null check (status in ('Closed', 'One lane', 'Passable with caution')),
  note        text not null default '',
  x           int not null,
  y           int not null,
  created_by  uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);

-- ---------- Notifications (one row per person) ----------
create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  kind        text not null,
  text        text not null,
  link        text not null,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

-- New report -> notify every admin.
create or replace function public.notify_new_report()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, kind, text, link)
  select p.id, 'new-report', 'New flood report submitted in ' || new.location, '/admin/reports?open=' || new.id
  from public.profiles p where p.role = 'admin';
  return new;
end;
$$;

-- Status change -> notify the reporter; approval -> also notify everyone else.
create or replace function public.notify_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare msg text;
begin
  if new.status is distinct from old.status then
    new.updated_at := now();
    msg := case new.status
      when 'review'   then 'Your report is now Under Review'
      when 'approved' then 'Your report has been Approved'
      when 'rejected' then 'Your report has been Rejected'
    end;
    if msg is not null then
      insert into public.notifications (user_id, kind, text, link)
      values (new.user_id, new.status, msg || ': ' || new.location, '/my-reports?open=' || new.id);
    end if;
    if new.status = 'approved' then
      insert into public.notifications (user_id, kind, text, link)
      select p.id, 'community', 'New verified flood report in ' || new.location, '/reports?open=' || new.id
      from public.profiles p where p.role = 'user' and p.id <> new.user_id;
    end if;
  end if;
  return new;
end;
$$;

-- New official alert -> notify all residents.
create or replace function public.notify_new_alert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, kind, text, link)
  select p.id, 'alert', 'Official ' || new.title || ' for ' || new.place, '/map'
  from public.profiles p where p.role = 'user';
  return new;
end;
$$;

-- Reporters cannot change a report's status or move it to someone else.
create or replace function public.guard_report_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.status := 'pending';
  new.status_note := '';
  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists reports_guard_insert on public.reports;
create trigger reports_guard_insert before insert on public.reports
  for each row execute function public.guard_report_insert();
drop trigger if exists reports_notify_insert on public.reports;
create trigger reports_notify_insert after insert on public.reports
  for each row execute function public.notify_new_report();
drop trigger if exists reports_notify_status on public.reports;
create trigger reports_notify_status before update on public.reports
  for each row execute function public.notify_status_change();
drop trigger if exists alerts_notify_insert on public.alerts;
create trigger alerts_notify_insert after insert on public.alerts
  for each row execute function public.notify_new_alert();

-- ---------- Row Level Security: who can see and change what ----------
alter table public.profiles      enable row level security;
alter table public.reports       enable row level security;
alter table public.alerts        enable row level security;
alter table public.closures      enable row level security;
alter table public.notifications enable row level security;

-- ---------- Table access for the website ----------
-- Newer Supabase projects don't open new tables to the website automatically.
-- These grants let the site reach the tables; the security rules below still
-- decide which rows each person can see or change.
grant usage on schema public to anon, authenticated;
grant select on public.reports, public.alerts, public.closures to anon, authenticated;
grant insert, update, delete on public.reports, public.alerts, public.closures to authenticated;
grant select on public.profiles, public.notifications to authenticated;
grant update (name, role) on public.profiles to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: admin update" on public.profiles;
create policy "profiles: admin update" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "profiles: update own name" on public.profiles;
create policy "profiles: update own name" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "reports: public sees approved" on public.reports;
create policy "reports: public sees approved" on public.reports
  for select using (status = 'approved' or user_id = auth.uid() or public.is_admin());
drop policy if exists "reports: signed-in users submit" on public.reports;
create policy "reports: signed-in users submit" on public.reports
  for insert to authenticated with check (true);
drop policy if exists "reports: admin update" on public.reports;
create policy "reports: admin update" on public.reports
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reports: admin delete" on public.reports;
create policy "reports: admin delete" on public.reports
  for delete using (public.is_admin());

drop policy if exists "alerts: everyone reads" on public.alerts;
create policy "alerts: everyone reads" on public.alerts for select using (true);
drop policy if exists "alerts: admin writes" on public.alerts;
create policy "alerts: admin writes" on public.alerts for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "closures: everyone reads" on public.closures;
create policy "closures: everyone reads" on public.closures for select using (true);
drop policy if exists "closures: admin writes" on public.closures;
create policy "closures: admin writes" on public.closures for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "notifications: read own" on public.notifications;
create policy "notifications: read own" on public.notifications
  for select using (user_id = auth.uid());
drop policy if exists "notifications: mark own read" on public.notifications;
create policy "notifications: mark own read" on public.notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Live updates ----------
do $$
declare t text;
begin
  foreach t in array array['reports', 'alerts', 'closures', 'notifications', 'profiles'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------- Photo storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "report photos: public read" on storage.objects;
create policy "report photos: public read" on storage.objects
  for select using (bucket_id = 'report-photos');
drop policy if exists "report photos: upload to own folder" on storage.objects;
create policy "report photos: upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'report-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "report photos: admin delete" on storage.objects;
create policy "report photos: admin delete" on storage.objects
  for delete using (bucket_id = 'report-photos' and public.is_admin());
