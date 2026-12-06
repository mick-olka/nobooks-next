-- Awards 2026: voter list and votes. Server-only access.
-- RLS is on with NO policies, so anon and authenticated roles get nothing.
-- The Next.js server reads and writes with the service-role key, which bypasses RLS.

create table if not exists public.awards_voters (
  discord_id text primary key check (discord_id ~ '^[0-9]{17,20}$'),
  minecraft_name text
);

create table if not exists public.awards_votes (
  discord_id text not null references public.awards_voters (discord_id) on delete cascade,
  category_id text not null,
  nominee_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (discord_id, category_id)
);

alter table public.awards_voters enable row level security;
alter table public.awards_votes enable row level security;

revoke all on public.awards_voters from anon, authenticated;
revoke all on public.awards_votes from anon, authenticated;

-- Vote counts for the Supabase dashboard. security_invoker keeps RLS in force.
create or replace view public.awards_results
  with (security_invoker = true) as
  select category_id, nominee_id, count(*)::int as votes
  from public.awards_votes
  group by category_id, nominee_id;

revoke all on public.awards_results from anon, authenticated;

-- Supabase normally grants these to service_role by default. These lines make it explicit.
grant select, insert, update, delete on public.awards_votes to service_role;
grant select, insert, update, delete on public.awards_voters to service_role;
grant select on public.awards_results to service_role;
