begin;

create table public.interest_signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  audience text not null check (audience in ('customer','partner')),
  name text not null check (length(name) between 1 and 100),
  email text,
  phone text,
  partner_role text,
  vehicle_category text,
  operating_area text,
  consented_at timestamptz not null default now(),
  notice_version text not null,
  check (email is not null or phone is not null),
  check ((audience='partner' and partner_role is not null) or
         (audience='customer' and partner_role is null and vehicle_category is null and operating_area is null))
);

create unique index signup_email on public.interest_signups (audience,email) where email is not null;
create unique index signup_phone on public.interest_signups (audience,phone) where phone is not null;

create table public.signup_limits (
  fingerprint text primary key,
  expires_at timestamptz not null,
  attempts integer not null
);
create index limit_expiry on public.signup_limits (expires_at);
alter table public.interest_signups enable row level security;
alter table public.signup_limits enable row level security;
revoke all on public.interest_signups, public.signup_limits from public, anon, authenticated;

-- A single transaction handles concurrent retries and limits across app instances.
create function public.register_interest(entry jsonb, visitor text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  hits integer;
begin
  delete from public.signup_limits where expires_at <= now();
  insert into public.signup_limits as limits (fingerprint, expires_at, attempts)
    values (visitor, now() + interval '10 minutes', 1)
    on conflict (fingerprint) do update set attempts = limits.attempts+1
    returning attempts into hits;
  if hits > 10 then return false; end if;

  insert into public.interest_signups
    (audience, name, email, phone, partner_role, vehicle_category, operating_area, notice_version)
  values
    (entry->>'audience', entry->>'name', entry->>'email', entry->>'phone',
     entry->>'partner_role', entry->>'vehicle_category', entry->>'operating_area', '1')
  on conflict do nothing;
  return true;
end;
$$;
revoke all on function public.register_interest(jsonb,text) from public, anon, authenticated;
grant execute on function public.register_interest(jsonb,text) to service_role;
commit;
