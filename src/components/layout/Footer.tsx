import Link from "next/link";
import { brand } from "@/config/brand.config";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-extrabold">{brand.name}</p>
          <p className="mt-2 text-sm text-muted">{brand.tagline}</p>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-2 gap-2 text-sm text-muted">
          {brand.nav.map((n) => <Link key={n.href} href={n.href} className="hover:text-ink">{n.label}</Link>)}
          <Link href="/manual" className="hover:text-ink">Manual do usuário</Link>
          <Link href="/privacidade" className="hover:text-ink">Privacidade</Link>
          <Link href="/termos" className="hover:text-ink">Termos de uso</Link>
        </nav>
        <p className="text-xs text-muted">{brand.disclaimer}</p>
      </div>
    </footer>
  );
}
