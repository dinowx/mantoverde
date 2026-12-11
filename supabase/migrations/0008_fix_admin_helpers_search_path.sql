-- Auth and trigger contexts may not include public in search_path.
create or replace function public.is_staff() returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists(
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'moderator')
  )
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists(
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  )
$$;

create or replace function public.protect_listing() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_staff() then
    new.seller_id := old.seller_id;
    if new.status = 'active' and old.status <> 'active' then new.status := old.status; end if;
    if old.status in ('rejected') then new.status := old.status; end if;
  end if;
  return new;
end $$;

create or replace function public.protect_comment() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_staff() then
    new.is_hidden := old.is_hidden;
    new.user_id := old.user_id;
    new.shirt_id := old.shirt_id;
  end if;
  return new;
end $$;
