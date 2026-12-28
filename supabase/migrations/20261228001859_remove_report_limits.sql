-- Only a small, known group uses the app: no sending limits, no ban on web addresses. Approval by the owner stays.
create or replace function public.submit_report(p_kind public.report_kind, p_name text, p_note text, p_lat numeric, p_lng numeric, p_spot_id text default null, p_zone text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  name_ text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:][:space:]]+', ' ', 'g'));
  note_ text := btrim(regexp_replace(coalesce(p_note, ''), '[[:cntrl:][:space:]]+', ' ', 'g'));
begin
  if char_length(name_) not between 2 and 60 or char_length(note_) > 300 then return 'bad_text'; end if;
  if p_lat is null or p_lng is null or p_lat not between 1.15 and 1.48 or p_lng not between 103.59 and 104.10 then return 'bad_place'; end if;
  -- the same report sent twice counts once
  if exists (select 1 from public.reports r where r.kind = p_kind and r.name = name_ and r.note = note_ and abs(r.lat - p_lat) < 0.0002 and abs(r.lng - p_lng) < 0.0002 and r.created_at > now() - interval '1 day') then return 'ok'; end if;
  insert into public.reports (kind, name, note, lat, lng, spot_id, zone) values (p_kind, name_, note_, p_lat, p_lng, left(p_spot_id, 40), left(p_zone, 20));
  return 'ok';
end $$;

-- The sender hashes were only there for the limits.
select cron.unschedule('forget-report-senders');
drop table private.report_hits;
drop table private.report_salt;
drop schema private;
