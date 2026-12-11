-- Auth runs with a restricted search_path, so qualify the profiles table.
create or replace function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'user_' || pg_catalog.substr(pg_catalog.replace(new.id::text, '-', ''), 1, 10));
  return new;
end $$;
