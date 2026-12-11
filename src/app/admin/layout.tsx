import Link from "next/link";
import { requireRole } from "@/lib/auth/permissions";
export const metadata = { title: "Admin", robots: { index: false } };
const nav = [["/admin", "Dashboard"], ["/admin/camisas", "Camisas"], ["/admin/importar", "Importar CSV"], ["/admin/anuncios", "Anúncios"], ["/admin/denuncias", "Denúncias"], ["/admin/comentarios", "Comentários"], ["/admin/historia", "História"], ["/admin/usuarios", "Usuários"]];
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { role } = await requireRole(["admin", "moderator"]);
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row">
      <nav aria-label="Admin" className="flex gap-2 overflow-x-auto md:w-48 md:flex-col">
        <p className="text-xs uppercase text-muted">Papel: {role}</p>
        {nav.map(([h, l]) => <Link key={h} href={h} className="whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted hover:bg-white/5 hover:text-ink">{l}</Link>)}
        {role === "admin" && <Link href="/admin/estilos" className="whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted hover:bg-white/5 hover:text-ink">Estilos (prévia)</Link>}
      </nav>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
