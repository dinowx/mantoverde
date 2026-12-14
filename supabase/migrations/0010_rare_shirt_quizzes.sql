alter table public.shirts
  add column is_rare boolean not null default false;

create table public.shirt_quizzes (
  shirt_id uuid primary key references public.shirts on delete cascade,
  questions jsonb not null
);
alter table public.shirt_quizzes enable row level security;
create policy shirt_quizzes_admin on public.shirt_quizzes
  for all using (public.is_admin()) with check (public.is_admin());

create table public.shirt_unlocks (
  shirt_id uuid not null references public.shirts on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (shirt_id, user_id)
);
alter table public.shirt_unlocks enable row level security;
create policy shirt_unlocks_read_own on public.shirt_unlocks
  for select using (user_id = auth.uid());

create or replace function public.save_shirt_quiz(p_shirt_id uuid, p_questions jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_question jsonb;
  v_option jsonb;
  v_is_rare boolean;
begin
  if not public.is_admin() then
    raise exception 'admin_required';
  end if;

  if p_questions is null then
    delete from public.shirt_quizzes where shirt_id = p_shirt_id;
    return;
  end if;

  select is_rare into v_is_rare
  from public.shirts
  where id = p_shirt_id;
  if not found or not v_is_rare then
    raise exception 'rare_shirt_required';
  end if;
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) <> 5 then
    raise exception 'quiz_requires_five_questions';
  end if;

  for v_question in select value from jsonb_array_elements(p_questions)
  loop
    if jsonb_typeof(v_question) is distinct from 'object' then
      raise exception 'invalid_quiz_question';
    end if;
    if jsonb_typeof(v_question->'prompt') is distinct from 'string'
      or length(btrim(v_question->>'prompt')) not between 1 and 300 then
      raise exception 'invalid_quiz_question';
    end if;
    if jsonb_typeof(v_question->'options') is distinct from 'array' then
      raise exception 'invalid_quiz_options';
    end if;
    if jsonb_array_length(v_question->'options') <> 3 then
      raise exception 'invalid_quiz_options';
    end if;
    if jsonb_typeof(v_question->'correct') is distinct from 'number'
      or (v_question->>'correct') not in ('0', '1', '2') then
      raise exception 'invalid_quiz_answer';
    end if;

    for v_option in select value from jsonb_array_elements(v_question->'options')
    loop
      if jsonb_typeof(v_option) is distinct from 'string'
        or length(btrim(v_option #>> '{}')) not between 1 and 160 then
        raise exception 'invalid_quiz_option';
      end if;
    end loop;
  end loop;

  insert into public.shirt_quizzes (shirt_id, questions)
  values (p_shirt_id, p_questions)
  on conflict (shirt_id) do update set questions = excluded.questions;
end;
$$;

create or replace function public.get_shirt_quiz(p_shirt_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object('prompt', q.item->'prompt', 'options', q.item->'options')
      order by q.ordinality
    ),
    '[]'::jsonb
  )
  from public.shirt_quizzes quiz
  join public.shirts shirt on shirt.id = quiz.shirt_id
  cross join lateral jsonb_array_elements(quiz.questions) with ordinality as q(item, ordinality)
  where shirt.id = p_shirt_id and shirt.is_rare and shirt.is_published;
$$;

create or replace function public.submit_shirt_quiz(p_shirt_id uuid, p_answers integer[])
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_questions jsonb;
  v_question record;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'authentication_required';
  end if;

  select quiz.questions into v_questions
  from public.shirt_quizzes quiz
  join public.shirts shirt on shirt.id = quiz.shirt_id
  where shirt.id = p_shirt_id and shirt.is_rare and shirt.is_published;
  if not found then
    raise exception 'quiz_not_found';
  end if;
  if coalesce(array_length(p_answers, 1), 0) <> 5 then
    raise exception 'quiz_requires_five_answers';
  end if;

  for v_question in
    select item, ordinality
    from jsonb_array_elements(v_questions) with ordinality as q(item, ordinality)
  loop
    if p_answers[v_question.ordinality::integer]::text <> (v_question.item->>'correct') then
      return false;
    end if;
  end loop;

  insert into public.shirt_unlocks (shirt_id, user_id)
  values (p_shirt_id, v_user_id)
  on conflict (shirt_id, user_id) do nothing;
  return true;
end;
$$;

revoke all on function public.save_shirt_quiz(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.save_shirt_quiz(uuid, jsonb) to authenticated;
revoke all on function public.get_shirt_quiz(uuid) from public;
grant execute on function public.get_shirt_quiz(uuid) to anon, authenticated;
revoke all on function public.submit_shirt_quiz(uuid, integer[]) from public, anon;
grant execute on function public.submit_shirt_quiz(uuid, integer[]) to authenticated;
