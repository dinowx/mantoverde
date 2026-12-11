insert into storage.buckets (id, name, public) values ('listings','listings',true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('shirts','shirts',true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('avatars','avatars',true) on conflict do nothing;

create policy "listings_public_read" on storage.objects for select using (bucket_id in ('listings','shirts','avatars'));
create policy "listings_owner_insert" on storage.objects for insert to authenticated
  with check (bucket_id='listings' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "listings_owner_delete" on storage.objects for delete to authenticated
  using (bucket_id='listings' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "shirts_admin_write" on storage.objects for all to authenticated
  using (bucket_id='shirts' and is_admin()) with check (bucket_id='shirts' and is_admin());
