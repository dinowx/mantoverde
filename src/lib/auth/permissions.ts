import { redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase/auth";

export type Role = "admin" | "moderator" | "seller" | "user";

/** Verifica o papel no servidor. Usado em layouts E em toda Server Action do admin. */
export async function requireRole(allowed: Role[]) {
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar?erro=Entre para continuar.");
  const { data: p } = await sb.from("profiles").select("role").eq("id", user.id).single();
  const role = (p?.role ?? "user") as Role;
  if (!allowed.includes(role)) redirect("/");
  return { sb, user, role };
}
