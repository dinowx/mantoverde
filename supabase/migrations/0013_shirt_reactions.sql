create table if not exists public.shirt_reactions (
  shirt_id uuid not null references public.shirts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction smallint not null check (reaction in (-1, 1)),
  updated_at timestamptz not null default now(),
  primary key (shirt_id, user_id)
);

alter table public.shirt_reactions enable row level security;

create policy shirt_reactions_read_own on public.shirt_reactions
  for select using (user_id = auth.uid());

create policy shirt_reactions_insert_own on public.shirt_reactions
  for insert with check (
    user_id = auth.uid()
    and exists (select 1 from public.shirts s where s.id = shirt_id and s.is_published)
  );

create policy shirt_reactions_update_own on public.shirt_reactions
  for update using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.shirts s where s.id = shirt_id and s.is_published)
  );

create policy shirt_reactions_delete_own on public.shirt_reactions
  for delete using (user_id = auth.uid());

create or replace view public.shirt_reaction_counts as
select
  s.id as shirt_id,
  count(r.user_id) filter (where r.reaction = 1)::integer as likes,
  count(r.user_id) filter (where r.reaction = -1)::integer as dislikes
from public.shirts s
left join public.shirt_reactions r on r.shirt_id = s.id
where s.is_published
group by s.id;

grant select on public.shirt_reaction_counts to anon, authenticated;
grant select, insert, update, delete on public.shirt_reactions to authenticated;
