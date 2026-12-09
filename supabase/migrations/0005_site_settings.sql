-- Global site settings (e.g., seasonal theme override).
create table if not exists public.site_settings (
	key text primary key,
	value text not null,
	updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "site_settings public read" on public.site_settings;
create policy "site_settings public read"
	on public.site_settings for select
	using (true);

drop policy if exists "site_settings admin write" on public.site_settings;
create policy "site_settings admin write"
	on public.site_settings for all
	using (public.get_user_role() = 'admin')
	with check (public.get_user_role() = 'admin');
