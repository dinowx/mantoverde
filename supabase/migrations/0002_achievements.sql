insert into achievements(code,title,description,threshold) values
('first_shirt','Primeira camisa','Adicionou a primeira camisa à coleção',1),
('ten_shirts','Colecionador','10 camisas na coleção',10),
('twenty_five','Acervo','25 camisas na coleção',25),
('three_decades','Viajante do tempo','Camisas de 3 décadas diferentes',3)
on conflict (code) do nothing;

create or replace function award_achievements() returns void
language plpgsql security definer set search_path = public as $$
declare n int; d int; uid uuid := auth.uid();
begin
  if uid is null then return; end if;
  select count(*) into n from shirt_collections where user_id=uid and status='have';
  select count(distinct floor(s.year/10)) into d from shirt_collections c
    join shirts s on s.id=c.shirt_id where c.user_id=uid and c.status='have' and s.year is not null;
  insert into user_achievements(user_id, achievement_id)
  select uid, id from achievements where
    (code='first_shirt' and n>=1) or (code='ten_shirts' and n>=10) or
    (code='twenty_five' and n>=25) or (code='three_decades' and d>=3)
  on conflict do nothing;
end $$;
grant execute on function award_achievements() to authenticated;
