-- Allow trusted database roles to assign the initial admin without enabling self-promotion.
create or replace function public.protect_role() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role <> old.role
    and not public.is_admin()
    and current_user not in ('postgres', 'service_role') then
    new.role := old.role;
  end if;
  return new;
end $$;
