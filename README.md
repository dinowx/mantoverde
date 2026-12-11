# Manto Verde

Plataforma de museu digital, ranking, coleção e marketplace de camisas. Next.js 15 + React 19 + Tailwind 4 + Supabase.

## Rodar localmente
1. `npm install`
2. `cp .env.example .env.local` (sem variáveis, o site abre com dados fictícios)
3. `npm run dev` → http://localhost:3000

## Ativar o banco (Supabase)
1. Crie um projeto em supabase.com.
2. No SQL Editor, rode em ordem: `supabase/migrations/0001` … `0008`.
3. Preencha `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
4. Siga `SECURITY.md` (confirmação de e-mail, URLs de redirect, captcha).
5. Cadastre-se no site e torne-se admin: `update public.profiles set role='admin' where username='SEU_USUARIO';`
6. Em `/admin/camisas`, cadastre suas ilustrações ou importe o CSV em `/admin/importar`.
7. Em `/admin/estilos`, experimente CSS em uma prévia local; o rascunho fica no navegador e não altera o site publicado.

## Publicar (Vercel)
Suba o repositório no GitHub, importe na Vercel e cadastre as mesmas variáveis de ambiente. Atualize `NEXT_PUBLIC_SITE_URL` e as Redirect URLs no Supabase.

## Trocar a identidade
Edite `src/config/brand.config.ts` (nome, slogan, logo) e as cores em `src/app/globals.css`.
