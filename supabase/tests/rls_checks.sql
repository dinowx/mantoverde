-- Testes manuais de RLS: rode no SQL Editor, trocando os UUIDs.
-- Substitua <USER_A> e <USER_B> por ids reais de auth.users e <LISTING_A> por um anúncio de A.
begin;
-- Simula o usuário B logado
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<USER_B>","role":"authenticated"}', true);

-- Esperado: 0 linhas (B não lê mensagens de conversas alheias)
select count(*) as msgs_visiveis_para_B from messages;
-- Esperado: erro/0 linhas afetadas (B não altera anúncio de A)
update listings set title = 'hack' where id = '<LISTING_A>';
-- Esperado: role continua 'user' (trigger protege)
update profiles set role = 'admin' where id = '<USER_B>';
select role from profiles where id = '<USER_B>';
-- Esperado: erro de CHECK/RLS (nota fora de 0–10)
insert into shirt_ratings(shirt_id, user_id, score) values ((select id from shirts limit 1), '<USER_B>', 11);
rollback;

-- Como anônimo:
begin; set local role anon;
-- Esperado: apenas anúncios ativos
select status, count(*) from listings group by 1;
-- Esperado: erro de permissão
select * from rate_events;
rollback;
