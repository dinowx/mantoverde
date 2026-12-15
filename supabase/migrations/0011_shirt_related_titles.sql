alter table public.shirts
  alter column related_titles set default '{}'::text[];

update public.shirts
set related_titles = '{}'
where related_titles is null;

comment on column public.shirts.related_titles is
  'Lista opcional dos títulos conquistados com esta camisa.';
