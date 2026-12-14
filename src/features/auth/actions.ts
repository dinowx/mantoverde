"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hasSupabase } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";
import { getSiteUrl } from "@/lib/site-url";

const creds = z.object({ email: z.string().email(), password: z.string().min(8, "Senha com no mínimo 8 caracteres") });
const back = (p: string, msg: string) => redirect(`${p}?erro=${encodeURIComponent(msg)}`);

export async function signUp(fd: FormData) {
  if (!hasSupabase) back("/cadastrar", "Supabase não configurado (.env.local).");
  const p = creds.safeParse(Object.fromEntries(fd));
  if (!p.success) back("/cadastrar", p.error.issues[0].message);
  const sb = await supabaseAuth();
  const { error } = await sb.auth.signUp({ ...p.data!, options: { emailRedirectTo: new URL("/auth/callback", getSiteUrl()).toString() } });
  if (error) back("/cadastrar", error.message);
  redirect("/entrar?ok=Verifique seu e-mail para confirmar a conta.");
}
export async function signIn(fd: FormData) {
  if (!hasSupabase) back("/entrar", "Supabase não configurado (.env.local).");
  const p = creds.safeParse(Object.fromEntries(fd));
  if (!p.success) back("/entrar", p.error.issues[0].message);
  const sb = await supabaseAuth();
  const { error } = await sb.auth.signInWithPassword(p.data!);
  if (error) back("/entrar", "E-mail ou senha inválidos, ou e-mail não confirmado.");
  const next = z.string().regex(/^\/camisa\/[a-z0-9-]+$/).safeParse(fd.get("next"));
  redirect(next.success ? next.data : "/");
}
export async function signOut() {
  if (hasSupabase) await (await supabaseAuth()).auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(fd: FormData) {
  if (!hasSupabase) back("/recuperar-senha", "Supabase não configurado (.env.local).");
  const p = z.string().email().safeParse(fd.get("email"));
  if (p.success) await (await supabaseAuth()).auth.resetPasswordForEmail(p.data, { redirectTo: new URL("/auth/callback?next=/redefinir-senha", getSiteUrl()).toString() });
  // resposta idêntica exista ou não a conta (evita enumeração de e-mails)
  redirect("/recuperar-senha?ok=Se o e-mail existir, enviaremos um link de redefinição.");
}

export async function updatePassword(fd: FormData) {
  const p = z.string().min(8, "Senha com no mínimo 8 caracteres").safeParse(fd.get("password"));
  if (!p.success) back("/redefinir-senha", p.error.issues[0].message);
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) back("/entrar", "Link expirado. Solicite uma nova redefinição.");
  const { error } = await sb.auth.updateUser({ password: p.data! });
  if (error) back("/redefinir-senha", "Não foi possível alterar a senha.");
  redirect("/?ok=senha");
}
