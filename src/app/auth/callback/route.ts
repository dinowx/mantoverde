import { NextResponse, type NextRequest } from "next/server";
import { supabaseAuth } from "@/lib/supabase/auth";

// Confirma e-mail e links de recuperação (fluxo PKCE).
export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const safe = next.startsWith("/") && !next.startsWith("//") ? next : "/"; // evita open redirect
  if (code) {
    const { error } = await (await supabaseAuth()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safe}`);
  }
  return NextResponse.redirect(`${origin}/entrar?erro=${encodeURIComponent("Link inválido ou expirado.")}`);
}
