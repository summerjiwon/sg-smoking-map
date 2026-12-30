-- The access token for OneMap, and how often it was used in this minute. One row, in a schema the public API does not serve.
create schema if not exists private;
create table private.onemap (
  one boolean primary key default true check (one),
  token text,
  expires_at timestamptz,
  tried_at timestamptz, -- the last time OneMap refused to give a new token
  minute timestamptz not null default date_trunc('minute', now()),
  calls integer not null default 0
);
insert into private.onemap default values;

-- Only the server function "onemap" may call these two.
create function public.onemap_take() returns table (token text, expires_at timestamptz, tried_at timestamptz, calls integer)
language sql security definer set search_path = '' as $$
  update private.onemap o
  set calls = case when o.minute = date_trunc('minute', now()) then o.calls + 1 else 1 end, minute = date_trunc('minute', now())
  returning o.token, o.expires_at, o.tried_at, o.calls
$$;
-- A new token, or nothing if OneMap refused.
create function public.onemap_keep(p_token text, p_expires timestamptz) returns void
language sql security definer set search_path = '' as $$
  update private.onemap
  set token = coalesce(p_token, token), expires_at = coalesce(p_expires, expires_at), tried_at = case when p_token is null then now() end
$$;
revoke execute on function public.onemap_take(), public.onemap_keep(text, timestamptz) from public, anon, authenticated;
grant execute on function public.onemap_take(), public.onemap_keep(text, timestamptz) to service_role;
