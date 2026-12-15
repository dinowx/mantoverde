# Manto Verde

Plataforma de museu digital, ranking, coleção e marketplace de camisas. Next.js 15 + React 19 + Tailwind 4 + Supabase.

## Rodar localmente
1. `npm install`
2. `cp .env.example .env.local` (sem variáveis, o site abre com dados fictícios)
3. `npm run dev` → http://localhost:3000

## Ativar o banco (Supabase)
1. Crie um projeto em supabase.com.
2. No SQL Editor, rode em ordem: `supabase/migrations/0001` … `0011`.
3. Preencha `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
4. Siga `SECURITY.md` (confirmação de e-mail, URLs de redirect, captcha).
5. Cadastre-se no site e torne-se admin: `update public.profiles set role='admin' where username='SEU_USUARIO';`
6. Em `/admin/camisas`, cadastre suas ilustrações ou importe o CSV em `/admin/importar`.
7. Para uma camisa rara, edite-a em `/admin/camisas`, marque “Camisa rara” e preencha as cinco perguntas, três alternativas e a resposta correta de cada uma. A camisa aparece no catálogo atual; os detalhes só são desbloqueados por usuários conectados que acertarem o quiz. Para adicionar mais raras, cadastre outras camisas pelo mesmo painel.
8. Ao cadastrar ou editar uma camisa, use o campo “Títulos conquistados com esta camisa” para informar uma conquista por linha. Os títulos aparecem no catálogo e na página da camisa.
9. Em `/admin/estilos`, experimente CSS em uma prévia local; o rascunho fica no navegador e não altera o site publicado.
10. Coleções públicas podem receber curtidas e iniciar uma conversa direta com o colecionador. Converse sempre pela área `/mensagens`; mensagens são privadas entre os participantes.

## Publicar (Vercel)
Suba o repositório no GitHub, importe na Vercel e cadastre as variáveis de ambiente. Em produção, a origem do domínio é obtida das variáveis de sistema da Vercel; localmente, use `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. No Supabase, defina o Site URL com o domínio de produção e adicione `https://SEU_DOMINIO/auth/callback` às Redirect URLs permitidas (além do callback local para desenvolvimento).

## Trocar a identidade
Edite `src/config/brand.config.ts` (nome, slogan, caminho do logo em `public/`) e as cores em `src/app/globals.css`.
