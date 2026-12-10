-- Atomic rate limiting.
-- The API used to count recent attempts and insert a new one in two round trips, so
-- parallel requests could all pass the check. This function serialises attempts per
-- (scope, ip_hash) with a transaction-scoped advisory lock, then counts and records
-- the attempt in one transaction. It also prunes attempts older than a day, which the
-- tables never did before.

create or replace function public.consume_rate_limit(
  p_scope text,
  p_ip_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent integer;
  since timestamptz := now() - make_interval(secs => p_window_seconds);
begin
  if p_scope not in ('contact', 'resume') then
    raise exception 'unknown rate-limit scope: %', p_scope;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_scope || ':' || p_ip_hash, 0));

  if p_scope = 'contact' then
    delete from public.contact_rate_limits where created_at < now() - interval '1 day';
    select count(*) into recent
    from public.contact_rate_limits
    where ip_hash = p_ip_hash and created_at >= since;
    if recent >= p_limit then
      return false;
    end if;
    insert into public.contact_rate_limits (ip_hash) values (p_ip_hash);
  else
    delete from public.resume_access_attempts where created_at < now() - interval '1 day';
    select count(*) into recent
    from public.resume_access_attempts
    where ip_hash = p_ip_hash and created_at >= since;
    if recent >= p_limit then
      return false;
    end if;
    insert into public.resume_access_attempts (ip_hash) values (p_ip_hash);
  end if;

  return true;
end;
$$;

-- Only the API (service role) may call it.
revoke all on function public.consume_rate_limit(text, text, integer, integer) from public;
revoke all on function public.consume_rate_limit(text, text, integer, integer) from anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, integer, integer) to service_role;
