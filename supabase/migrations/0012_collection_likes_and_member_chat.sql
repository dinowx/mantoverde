create table if not exists public.collection_likes (
  collection_owner_id uuid not null references public.profiles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (collection_owner_id, user_id),
  check (collection_owner_id <> user_id)
);

alter table public.collection_likes enable row level security;

drop policy if exists collection_likes_read on public.collection_likes;
drop policy if exists collection_likes_insert on public.collection_likes;
drop policy if exists collection_likes_delete on public.collection_likes;

create policy collection_likes_read on public.collection_likes
  for select using (true);

create policy collection_likes_insert on public.collection_likes
  for insert with check (user_id = auth.uid());

create policy collection_likes_delete on public.collection_likes
  for delete using (user_id = auth.uid());

create unique index if not exists conversations_direct_pair
  on public.conversations (
    least(buyer_id::text, seller_id::text),
    greatest(buyer_id::text, seller_id::text)
  )
  where listing_id is null;

drop policy if exists conv_ins on public.conversations;

create policy conv_ins on public.conversations
  for insert with check (
    buyer_id = auth.uid()
    and buyer_id <> seller_id
    and (
      listing_id is null
      or exists (
        select 1
        from public.listings l
        where l.id = listing_id
          and l.seller_id = conversations.seller_id
          and l.status = 'active'
      )
    )
  );
