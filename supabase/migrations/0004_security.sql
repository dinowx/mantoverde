-- 0004 — Endurecimento de segurança (rode depois de 0001–0003)

-- 1) Limite de ações por usuário, aplicado no banco (não dá para burlar pelo front)
create table if not exists rate_events (
  id bigserial primary key, user_id uuid not null, action text not null,
  created_at timestamptz not null default now());
create index if not exists rate_events_idx on rate_events (user_id, action, created_at desc);
alter table rate_events enable row level security; -- sem policies: ninguém lê/escreve direto

create or replace function enforce_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); mx int := tg_argv[0]::int; win int := tg_argv[1]::int; n int;
begin
  if uid is null then return new; end if;  -- service role / jobs internos
  select count(*) into n from rate_events
   where user_id = uid and action = tg_table_name and created_at > now() - make_interval(secs => win);
  if n >= mx then raise exception 'rate_limit_exceeded' using errcode = 'P0001'; end if;
  insert into rate_events(user_id, action) values (uid, tg_table_name);
  return new;
end $$;

create trigger rl_listings  before insert on listings      for each row execute function enforce_rate_limit(5, 86400);
create trigger rl_messages  before insert on messages      for each row execute function enforce_rate_limit(30, 60);
create trigger rl_comments  before insert on comments      for each row execute function enforce_rate_limit(10, 60);
create trigger rl_reports   before insert on reports       for each row execute function enforce_rate_limit(10, 3600);
create trigger rl_ratings   before insert on shirt_ratings for each row execute function enforce_rate_limit(60, 3600);
create trigger rl_convs     before insert on conversations for each row execute function enforce_rate_limit(15, 3600);

-- 2) Vendedor não pode se auto-aprovar nem trocar o dono do anúncio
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
create trigger trg_protect_listing before update on listings for each row execute function public.protect_listing();

-- 3) Autor não pode desfazer ocultação feita pela moderação
create or replace function public.protect_comment() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_staff() then new.is_hidden := old.is_hidden; new.user_id := old.user_id; new.shirt_id := old.shirt_id; end if;
  return new;
end $$;
create trigger trg_protect_comment before update on comments for each row execute function public.protect_comment();

-- 4) Conversa só pode ser aberta com o vendedor real de um anúncio ativo
drop policy if exists conv_ins on conversations;
create policy conv_ins on conversations for insert with check (
  buyer_id = auth.uid() and exists (
    select 1 from listings l where l.id = listing_id and l.seller_id = conversations.seller_id and l.status = 'active'));

-- 5) Avaliação apenas de camisas publicadas
drop policy if exists rat_ins on shirt_ratings;
create policy rat_ins on shirt_ratings for insert with check (
  user_id = auth.uid() and exists (select 1 from shirts s where s.id = shirt_id and s.is_published));

-- 6) Limites e tipos permitidos nos buckets de upload
update storage.buckets set file_size_limit = 5242880,  allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'listings';
update storage.buckets set file_size_limit = 8388608,  allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'shirts';
update storage.buckets set file_size_limit = 2097152,  allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'avatars';

-- 7) Funções SECURITY DEFINER não devem ser chamáveis por anônimos
revoke execute on function award_achievements() from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
