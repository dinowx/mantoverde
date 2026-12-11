import { requireRole } from "@/lib/auth/permissions";
export default async function Dashboard() {
  const { sb } = await requireRole(["admin", "moderator"]);
  const c = (t: string, f?: (q: any) => any) => { const q = sb.from(t).select("*", { count: "exact", head: true }); return (f ? f(q) : q).then((r: { count: number | null }) => r.count ?? 0); };
  const [shirts, pub, users, ratings, pend, reports, cols] = await Promise.all([
    c("shirts"), c("shirts", (q) => q.eq("is_published", true)), c("profiles"), c("shirt_ratings"),
    c("listings", (q) => q.eq("status", "pending")), c("reports", (q) => q.eq("status", "open")), c("shirt_collections")]);
  const cards: [string, number][] = [["Camisas", shirts], ["Publicadas", pub], ["Usuários", users], ["Avaliações", ratings], ["Itens em coleções", cols], ["Anúncios pendentes", pend], ["Denúncias abertas", reports]];
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map(([k, v]) => <div key={k} className="rounded-xl border border-white/10 bg-surface p-4"><p className="text-xs text-muted">{k}</p><p className="font-display text-4xl font-extrabold text-brand-soft">{v}</p></div>)}
      </div>
    </>
  );
}
