-- The private dashboard uses the server's service role. Keep RLS and public revocations intact.
grant select (id, created_at, audience, name, email, phone, partner_role, vehicle_category, operating_area)
  on public.interest_signups to service_role;
