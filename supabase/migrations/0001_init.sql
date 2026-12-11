-- NOME DO PROJETO — schema inicial (Supabase / PostgreSQL)
create extension if not exists pg_trgm;

create type user_role as enum ('admin','moderator','seller','user');
create type shirt_category as enum ('home','away','third');
create type collection_status as enum ('have','had','want');
create type listing_type as enum ('sale','trade');
create type authenticity as enum ('original','replica','unofficial');
create type listing_status as enum ('pending','active','sold','removed','rejected');
create type report_status as enum ('open','reviewing','resolved','dismissed');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,24}$'),
  avatar_url text, bio text,
  role user_role not null default 'user',
  collection_public boolean not null default true,
  favorite_shirt_id uuid,
  city text, created_at timestamptz not null default now()
);

create table eras (
  id serial primary key, slug text unique not null, title text not null,
  start_year int not null, end_year int, context text,
  sort_order int not null default 0
);

create table shirts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, title text not null,
  era_id int references eras, year int, season text,
  manufacturer text, sponsor text,
  category shirt_category not null,
  description text, trivia text, related_players text[], related_titles text[],
  main_image_url text not null,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index on shirts (year); create index on shirts (era_id);
create index on shirts (manufacturer); create index on shirts (sponsor);
create index on shirts using gin (title gin_trgm_ops);

create table shirt_seasons (
  id serial primary key, label text unique not null, year_start int not null, year_end int
);
create table shirt_images (
  id uuid primary key default gen_random_uuid(),
  shirt_id uuid not null references shirts on delete cascade,
  url text not null, caption text, sort_order int default 0
);
create table historical_events (
  id uuid primary key default gen_random_uuid(),
  era_id int references eras, event_date date, year int not null,
  title text not null, body text, source_url text, image_url text,
  is_published boolean not null default false
);

create table shirt_ratings (
  id uuid primary key default gen_random_uuid(),
  shirt_id uuid not null references shirts on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  score numeric(3,1) not null check (score between 0 and 10),
  updated_at timestamptz not null default now(),
  unique (shirt_id, user_id)
);
create index on shirt_ratings (shirt_id);

create table shirt_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  shirt_id uuid not null references shirts on delete cascade,
  status collection_status not null,
  created_at timestamptz not null default now(),
  unique (user_id, shirt_id)
);
create table shirt_favorites (
  user_id uuid references profiles on delete cascade,
  shirt_id uuid references shirts on delete cascade,
  primary key (user_id, shirt_id)
);

create table listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references profiles on delete cascade,
  shirt_id uuid references shirts,
  title text not null, season text, size text not null,
  condition text not null, price numeric(10,2) check (price >= 0),
  description text, approx_location text,
  authenticity authenticity not null, type listing_type not null,
  status listing_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index on listings (status, created_at desc); create index on listings (shirt_id);
create table listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings on delete cascade,
  url text not null, sort_order int default 0
);
create table listing_favorites (
  user_id uuid references profiles on delete cascade,
  listing_id uuid references listings on delete cascade,
  primary key (user_id, listing_id)
);

create table conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings on delete set null,
  buyer_id uuid not null references profiles, seller_id uuid not null references profiles,
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id), check (buyer_id <> seller_id)
);
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations on delete cascade,
  sender_id uuid not null references profiles,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on messages (conversation_id, created_at);

create table comments (
  id uuid primary key default gen_random_uuid(),
  shirt_id uuid not null references shirts on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  parent_id uuid references comments on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles,
  target_type text not null check (target_type in ('listing','comment','message','profile')),
  target_id uuid not null, reason text not null,
  status report_status not null default 'open',
  created_at timestamptz not null default now()
);
create table achievements (
  id serial primary key, code text unique not null, title text not null,
  description text, icon text, threshold int
);
create table user_achievements (
  user_id uuid references profiles on delete cascade,
  achievement_id int references achievements,
  earned_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

-- Ranking (média e contagem)
create view shirt_rankings as
select s.id as shirt_id, s.era_id, s.year,
       round(avg(r.score),2) as avg_score, count(r.id) as votes,
       (select count(*) from shirt_collections c where c.shirt_id=s.id and c.status='have') as owners,
       (select count(*) from shirt_collections c where c.shirt_id=s.id and c.status='want') as wanters
from shirts s left join shirt_ratings r on r.shirt_id=s.id
where s.is_published group by s.id;

-- Helpers
create function public.is_staff() returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','moderator'))
$$;
create function public.is_admin() returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin')
$$;

-- Impede auto-promoção de papel
create function public.protect_role() returns trigger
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
create trigger trg_protect_role before update on profiles
  for each row execute function public.protect_role();

-- RLS
alter table profiles enable row level security;
alter table eras enable row level security;
alter table shirts enable row level security;
alter table shirt_seasons enable row level security;
alter table shirt_images enable row level security;
alter table historical_events enable row level security;
alter table shirt_ratings enable row level security;
alter table shirt_collections enable row level security;
alter table shirt_favorites enable row level security;
alter table listings enable row level security;
alter table listing_images enable row level security;
alter table listing_favorites enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table comments enable row level security;
alter table reports enable row level security;
alter table achievements enable row level security;
alter table user_achievements enable row level security;

create policy profiles_read on profiles for select using (true);
create policy profiles_self on profiles for update using (id=auth.uid()) with check (id=auth.uid());
create policy profiles_admin on profiles for all using (is_admin());

-- Conteúdo público, escrita só admin
create policy eras_read on eras for select using (true);
create policy eras_w on eras for all using (is_admin());
create policy seasons_read on shirt_seasons for select using (true);
create policy seasons_w on shirt_seasons for all using (is_admin());
create policy shirts_read on shirts for select using (is_published or is_staff());
create policy shirts_w on shirts for all using (is_admin());
create policy simg_read on shirt_images for select using (true);
create policy simg_w on shirt_images for all using (is_admin());
create policy hist_read on historical_events for select using (is_published or is_staff());
create policy hist_w on historical_events for all using (is_admin());
create policy ach_read on achievements for select using (true);
create policy ach_w on achievements for all using (is_admin());
create policy uach_read on user_achievements for select using (true);

-- Avaliações
create policy rat_read on shirt_ratings for select using (true);
create policy rat_ins on shirt_ratings for insert with check (user_id=auth.uid());
create policy rat_upd on shirt_ratings for update using (user_id=auth.uid());
create policy rat_del on shirt_ratings for delete using (user_id=auth.uid());

-- Coleção (pública ou privada)
create policy col_read on shirt_collections for select using (
  user_id=auth.uid() or is_staff()
  or exists(select 1 from profiles p where p.id=user_id and p.collection_public));
create policy col_w on shirt_collections for all
  using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy fav_own on shirt_favorites for all
  using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy lfav_own on listing_favorites for all
  using (user_id=auth.uid()) with check (user_id=auth.uid());

-- Marketplace
create policy lst_read on listings for select using (status='active' or seller_id=auth.uid() or is_staff());
create policy lst_ins on listings for insert with check (seller_id=auth.uid() and status='pending');
create policy lst_upd on listings for update using (seller_id=auth.uid() or is_staff());
create policy lst_del on listings for delete using (seller_id=auth.uid() or is_staff());
create policy limg_read on listing_images for select using (
  exists(select 1 from listings l where l.id=listing_id and (l.status='active' or l.seller_id=auth.uid() or is_staff())));
create policy limg_w on listing_images for all using (
  exists(select 1 from listings l where l.id=listing_id and l.seller_id=auth.uid()));

-- Mensagens privadas: só os dois participantes
create policy conv_read on conversations for select using (auth.uid() in (buyer_id, seller_id));
create policy conv_ins on conversations for insert with check (buyer_id=auth.uid());
create policy msg_read on messages for select using (
  exists(select 1 from conversations c where c.id=conversation_id and auth.uid() in (c.buyer_id,c.seller_id)));
create policy msg_ins on messages for insert with check (
  sender_id=auth.uid() and exists(select 1 from conversations c
    where c.id=conversation_id and auth.uid() in (c.buyer_id,c.seller_id)));

-- Comentários e denúncias
create policy com_read on comments for select using (not is_hidden or user_id=auth.uid() or is_staff());
create policy com_ins on comments for insert with check (user_id=auth.uid());
create policy com_upd on comments for update using (user_id=auth.uid() or is_staff());
create policy com_del on comments for delete using (user_id=auth.uid() or is_staff());
create policy rep_ins on reports for insert with check (reporter_id=auth.uid());
create policy rep_read on reports for select using (reporter_id=auth.uid() or is_staff());
create policy rep_upd on reports for update using (is_staff());

-- Perfil automático no cadastro
create function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'user_' || pg_catalog.substr(pg_catalog.replace(new.id::text, '-', ''), 1, 10));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
