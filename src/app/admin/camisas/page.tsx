import Link from "next/link";
import { requireRole } from "@/lib/auth/permissions";
import { setShirtFlags } from "@/features/admin/actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { sb } = await requireRole(["admin"]);
  const { data } = await sb.from("shirts").select("id,title,year,is_published,is_featured,is_rare").order("year", { ascending: false }).limit(500);
  const Flag = ({ id, field, on, label }: { id: string; field: string; on: boolean; label: string }) => (
    <form action={setShirtFlags}><input type="hidden" name="id" value={id} /><input type="hidden" name="field" value={field} /><input type="hidden" name="value" value={String(!on)} />
      <button className={`rounded px-2 py-1 text-xs ${on ? "bg-brand/30 text-brand-soft" : "border border-white/20 text-muted"}`}>{label}</button></form>);
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="font-display text-4xl font-extrabold">Camisas</h1><Link href="/admin/camisas/nova" className="rounded-md bg-brand px-4 py-2 font-semibold text-void">Nova camisa</Link></div>
      {(await searchParams).ok && <p role="status" className="mt-3 rounded bg-brand/20 p-3 text-sm text-brand-soft">{(await searchParams).ok}</p>}
      <ul className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {(data ?? []).map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 p-3">
            <Link href={`/admin/camisas/${s.id}`} className="flex-1 hover:text-accent">{s.title} <span className="text-xs text-muted">{s.year}</span>{s.is_rare && <span className="ml-2 rounded bg-brand/20 px-2 py-1 text-xs text-brand-soft">Rara · quiz</span>}</Link>
            <Flag id={s.id} field="is_published" on={s.is_published} label={s.is_published ? "Publicada" : "Rascunho"} />
            <Flag id={s.id} field="is_featured" on={s.is_featured} label="Destaque" />
          </li>))}
      </ul>
    </>
  );
}
