-- Visitor reports. Visitors may only call submit_report() and read approved places; the owner approves by changing status.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.report_status as enum ('pending', 'approved', 'rejected');
create type public.report_kind as enum ('place', 'problem');

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status public.report_status not null default 'pending',
  kind public.report_kind not null,
  name text not null check (char_length(name) between 2 and 60),
  note text not null default '' check (char_length(note) <= 300),
  zone text check (char_length(zone) <= 20),
  spot_id text check (char_length(spot_id) <= 40),
  lat numeric(8, 6) not null check (lat between 1.15 and 1.48),
  lng numeric(9, 6) not null check (lng between 103.59 and 104.10),
  map_url text generated always as ('https://www.google.com/maps?q=' || lat::text || ',' || lng::text) stored
);
comment on table public.reports is 'Set status to approved to show a place on the map. zone = no-smoking area the app detected at that point.';
create index reports_status_created_at_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;
revoke all on table public.reports from anon, authenticated;
grant select (id, created_at, name, note, lat, lng) on table public.reports to anon;
grant select, insert, update, delete on table public.reports to service_role;
create policy "Anyone can read approved places" on public.reports for select to anon using (status = 'approved' and kind = 'place');

-- Flood control. Holds a salted hash of the sender's address for at most about a day, never the address.
create table private.report_salt (salt text not null);
insert into private.report_salt values (gen_random_uuid()::text || gen_random_uuid()::text);
create unlogged table private.report_hits (who text not null, at timestamptz not null default now());
create index report_hits_who_at_idx on private.report_hits (who, at desc);

create function public.submit_report(p_kind public.report_kind, p_name text, p_note text, p_lat numeric, p_lng numeric, p_spot_id text default null, p_zone text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  h json := nullif(current_setting('request.headers', true), '')::json;
  who_ text; name_ text; note_ text;
begin
  who_ := encode(sha256(convert_to(coalesce(h ->> 'cf-connecting-ip', split_part(h ->> 'x-forwarded-for', ',', 1), 'unknown') || (select salt from private.report_salt limit 1), 'UTF8')), 'hex');
  if (select count(*) from private.report_hits where who = who_ and at > now() - interval '1 hour') >= 5 then return 'too_many'; end if;
  if (select count(*) from public.reports where created_at > now() - interval '1 day') >= 300 then return 'busy'; end if;

  name_ := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:][:space:]]+', ' ', 'g'));
  note_ := btrim(regexp_replace(coalesce(p_note, ''), '[[:cntrl:][:space:]]+', ' ', 'g'));
  if char_length(name_) not between 2 and 60 or char_length(note_) > 300 then return 'bad_text'; end if;
  if (name_ || ' ' || note_) ~* '(https?:|www\.)' then return 'no_links'; end if;
  if p_lat is null or p_lng is null or p_lat not between 1.15 and 1.48 or p_lng not between 103.59 and 104.10 then return 'bad_place'; end if;

  insert into private.report_hits (who) values (who_);
  -- the same report sent twice counts once
  if exists (select 1 from public.reports r where r.kind = p_kind and r.name = name_ and r.note = note_ and abs(r.lat - p_lat) < 0.0002 and abs(r.lng - p_lng) < 0.0002 and r.created_at > now() - interval '1 day') then return 'ok'; end if;
  insert into public.reports (kind, name, note, lat, lng, spot_id, zone) values (p_kind, name_, note_, p_lat, p_lng, left(p_spot_id, 40), left(p_zone, 20));
  return 'ok';
end $$;
revoke all on function public.submit_report from public, authenticated;
grant execute on function public.submit_report to anon;

create extension if not exists pg_cron;
select cron.schedule('forget-report-senders', '17 * * * *', $$delete from private.report_hits where at < now() - interval '1 day'$$);
