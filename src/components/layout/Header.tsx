import Link from "next/link";
import { brand } from "@/config/brand.config";
import { hasSupabase } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";
import { signOut } from "@/features/auth/actions";

export async function Header() {
  let logged = false;
  let canAccessAdmin = false;
  if (hasSupabase) {
    const sb = await supabaseAuth();
    const { data: { user } } = await sb.auth.getUser();
    logged = !!user;
    if (user) {
      const { data: profile, error } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
      if (error) throw new Error(`Não foi possível verificar o acesso ao painel: ${error.message}`);
      canAccessAdmin = profile?.role === "admin" || profile?.role === "moderator";
    }
  }
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-void/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-wide">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-brand text-void">{brand.logoText}</span>
          <span className="hidden sm:inline">{brand.name}</span>
        </Link>
        <nav aria-label="Principal" className="hidden gap-6 text-sm md:flex">
          {brand.nav.map((n) => <Link key={n.href} href={n.href} className="text-muted transition hover:text-ink">{n.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2 text-sm">
          {logged ? (
            <>
              {canAccessAdmin && <Link href="/admin" className="rounded-md bg-brand px-3 py-2 font-semibold text-void hover:bg-brand-soft">Painel admin</Link>}
              <Link href="/mensagens" className="rounded-md px-3 py-2 text-muted hover:text-ink">Mensagens</Link>
              <Link href="/minha-colecao" className="rounded-md px-3 py-2 text-muted hover:text-ink">Minha coleção</Link>
              <form action={signOut}><button className="rounded-md border border-white/20 px-3 py-2 hover:border-accent">Sair</button></form>
            </>
          ) : (
            <>
              <Link href="/entrar" className="rounded-md px-3 py-2 text-muted hover:text-ink">Entrar</Link>
              <Link href="/cadastrar" className="rounded-md bg-brand px-3 py-2 font-semibold text-void hover:bg-brand-soft">Criar conta</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
