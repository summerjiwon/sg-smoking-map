-- The API refuses an UPDATE without WHERE, even of a table with a single row.
create or replace function public.onemap_take() returns table (token text, expires_at timestamptz, tried_at timestamptz, calls integer)
language sql security definer set search_path = '' as $$
  update private.onemap o
  set calls = case when o.minute = date_trunc('minute', now()) then o.calls + 1 else 1 end, minute = date_trunc('minute', now())
  where o.one
  returning o.token, o.expires_at, o.tried_at, o.calls
$$;
create or replace function public.onemap_keep(p_token text, p_expires timestamptz) returns void
language sql security definer set search_path = '' as $$
  update private.onemap
  set token = coalesce(p_token, token), expires_at = coalesce(p_expires, expires_at), tried_at = case when p_token is null then now() end
  where one
$$;
