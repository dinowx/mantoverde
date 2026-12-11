# Checklist de segurança (faça no painel do Supabase)

Authentication → Providers/Settings
- [ ] Confirm email: ATIVADO
- [ ] Site URL = `https://SEU_DOMINIO` (produção, nunca localhost); Redirect URLs: `https://SEU_DOMINIO/auth/callback` e `http://localhost:3000/auth/callback`
- [ ] Senha mínima 8 e "Leaked password protection" ativado (se disponível no seu plano)
- [ ] Authentication → Attack Protection → CAPTCHA (Turnstile/hCaptcha) para cadastro
- [ ] Authentication → Rate Limits: revise limites de e-mail/login

Banco
- [ ] Rodar 0001 → 0004 em ordem
- [ ] Rodar `supabase/tests/rls_checks.sql` com 2 usuários de teste e conferir os resultados esperados
- [ ] Nunca expor `SUPABASE_SERVICE_ROLE_KEY` no front (este projeto não a usa no navegador)

Storage
- [ ] Buckets `listings`, `shirts`, `avatars` com limite de tamanho e MIME (0004 já aplica)

Pendente / limitações conhecidas
- Sem CSP restritiva (Next injeta scripts inline); avaliar nonce antes de produção.
- Limites de taxa só no banco (inserções). Rotas de login dependem dos limites do Supabase Auth.
- Detecção de upload malicioso limita-se a tipo declarado e tamanho; considere antivírus/reprocessamento de imagens.
