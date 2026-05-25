-- Row Level Security

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.services enable row level security;
alter table public.inquiries enable row level security;
alter table public.supplier_signups enable row level security;

-- Public read: active catalog
create policy categories_public_read on public.categories
  for select to anon, authenticated using (true);

create policy products_public_read on public.products
  for select to anon, authenticated using (status = 'active');

create policy services_public_read on public.services
  for select to anon, authenticated using (status = 'active');

-- Public insert: lead forms
create policy inquiries_public_insert on public.inquiries
  for insert to anon, authenticated with check (true);

create policy supplier_signups_public_insert on public.supplier_signups
  for insert to anon, authenticated with check (true);

-- Admin: authenticated users with admin profile
create policy profiles_admin_read on public.profiles
  for select to authenticated using (auth.uid() = id);

create policy categories_admin_all on public.categories
  for all to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy products_admin_all on public.products
  for all to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy services_admin_all on public.services
  for all to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy inquiries_admin_all on public.inquiries
  for all to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy supplier_signups_admin_all on public.supplier_signups
  for all to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
