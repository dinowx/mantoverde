-- Apenas os períodos (sem conteúdo histórico). Contexto, eventos e títulos são cadastrados pelo admin com fonte.
insert into eras (slug, title, start_year, end_year, sort_order) values
('1914-1930','1914–1930',1914,1930,1),('1930-1940','1930–1940',1930,1940,2),('1940-1960','1940–1960',1940,1960,3),
('1960-1970','1960–1970',1960,1970,4),('1970-1980','1970–1980',1970,1980,5),('1980-1990','1980–1990',1980,1990,6),
('1990-2000','1990–2000',1990,2000,7),('2000-2010','2000–2010',2000,2010,8),('2010-2020','2010–2020',2010,2020,9),
('2020-hoje','2020 até a atualidade',2020,null,10) on conflict (slug) do nothing;
