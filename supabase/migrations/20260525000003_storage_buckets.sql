-- Storage buckets for product images and PDFs

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('documents', 'documents', true, 52428800, array['application/pdf'])
on conflict (id) do nothing;

-- Public read for catalog assets
create policy product_images_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

create policy documents_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'documents');

-- Admin upload (authenticated admin profile)
create policy product_images_admin_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy documents_admin_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'documents'
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy storage_admin_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('product-images', 'documents')
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );
