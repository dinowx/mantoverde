import Link from "next/link";
import Image from "next/image";
import { brand } from "@/config/brand.config";
import { hasSupabase } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";
import { signOut } from "@/features/auth/actions";
import { MobileMenu } from "./MobileMenu";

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
        <Link href="/" aria-label={brand.name} className="flex shrink-0 items-center">
          <Image src={brand.logoSrc} alt={brand.name} width={345} height={48} priority className="h-auto w-[120px] sm:w-[160px] md:w-[180px]" />
        </Link>
        <nav aria-label="Principal" className="hidden gap-6 text-sm md:flex">
          {brand.nav.map((n) => <Link key={n.href} href={n.href} className="text-muted transition hover:text-ink">{n.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 text-sm md:flex">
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
        <MobileMenu>
          <nav aria-label="Navegação móvel" className="grid gap-1 text-sm">
            {brand.nav.map((n) => <Link key={n.href} href={n.href} className="rounded-md px-3 py-3 text-muted transition hover:bg-surface hover:text-ink">{n.label}</Link>)}
          </nav>
          <div className="mt-3 grid gap-2 border-t border-white/10 pt-3 text-sm">
            {logged ? (
              <>
                {canAccessAdmin && <Link href="/admin" className="rounded-md bg-brand px-3 py-2 text-center font-semibold text-void hover:bg-brand-soft">Painel admin</Link>}
                <Link href="/mensagens" className="rounded-md px-3 py-2 text-muted hover:bg-surface hover:text-ink">Mensagens</Link>
                <Link href="/minha-colecao" className="rounded-md px-3 py-2 text-muted hover:bg-surface hover:text-ink">Minha coleção</Link>
                <form action={signOut}><button className="w-full rounded-md border border-white/20 px-3 py-2 text-left hover:border-accent">Sair</button></form>
              </>
            ) : (
              <>
                <Link href="/entrar" className="rounded-md px-3 py-2 text-muted hover:bg-surface hover:text-ink">Entrar</Link>
                <Link href="/cadastrar" className="rounded-md bg-brand px-3 py-2 text-center font-semibold text-void hover:bg-brand-soft">Criar conta</Link>
              </>
            )}
          </div>
        </MobileMenu>
      </div>
    </header>
  );
}
