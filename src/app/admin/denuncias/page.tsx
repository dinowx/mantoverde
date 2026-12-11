import Link from "next/link";
import { requireRole } from "@/lib/auth/permissions";
import { setReportStatus } from "@/features/admin/actions";
export default async function Page() {
  const { sb } = await requireRole(["admin", "moderator"]);
  const { data } = await sb.from("reports").select("id,target_type,target_id,reason,status,created_at").order("created_at", { ascending: false }).limit(100);
  const B = ({ id, st, l }: { id: string; st: string; l: string }) => <form action={setReportStatus}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={st} /><button className="rounded border border-white/20 px-2 py-1 text-xs hover:border-accent">{l}</button></form>;
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold">Denúncias</h1>
      <ul className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {(data ?? []).length === 0 && <li className="p-4 text-muted">Nenhuma denúncia.</li>}
        {(data ?? []).map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
            <div className="flex-1 text-sm"><p>{r.reason}</p><p className="text-xs text-muted">{r.target_type} · {r.status} · {r.target_type === "listing" ? <Link className="text-accent" href={`/marketplace/${r.target_id}`}>ver anúncio</Link> : r.target_id}</p></div>
            <B id={r.id} st="reviewing" l="Em análise" /><B id={r.id} st="resolved" l="Resolvida" /><B id={r.id} st="dismissed" l="Descartar" />
          </li>))}
      </ul>
    </>
  );
}
