import { requireRole } from "@/lib/auth/permissions";
import { saveEvent, deleteEvent } from "@/features/admin/actions";
const f = "mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-2 text-sm";
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { sb } = await requireRole(["admin"]);
  const [{ data: eras }, { data: ev }] = await Promise.all([sb.from("eras").select("id,title").order("sort_order"), sb.from("historical_events").select("id,year,title,is_published").order("year", { ascending: false }).limit(200)]);
  const erro = (await searchParams).erro;
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-4xl font-extrabold">Eventos históricos</h1>
      <p className="mt-2 text-sm text-muted">Só publique fatos verificáveis, sempre com a URL da fonte.</p>
      {erro && <p role="alert" className="mt-3 rounded bg-red-500/15 p-3 text-sm text-red-300">{erro}</p>}
      <form action={saveEvent} className="mt-6 space-y-3">
        <label className="block text-sm text-muted">Período<select name="era_id" className={f}>{(eras ?? []).map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></label>
        <label className="block text-sm text-muted">Ano<input name="year" type="number" required className={f} /></label>
        <label className="block text-sm text-muted">Título<input name="title" required className={f} /></label>
        <label className="block text-sm text-muted">Descrição<textarea name="body" rows={3} className={f} /></label>
        <label className="block text-sm text-muted">Fonte (URL)<input name="source_url" type="url" className={f} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" /> Publicar</label>
        <button className="rounded-md bg-brand px-5 py-2 font-semibold text-void">Adicionar</button>
      </form>
      <ul className="mt-8 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {(ev ?? []).map((x) => <li key={x.id} className="flex items-center gap-3 p-3 text-sm"><span className="flex-1">{x.year} — {x.title} <span className="text-xs text-muted">{x.is_published ? "publicado" : "rascunho"}</span></span>
          <form action={deleteEvent}><input type="hidden" name="id" value={x.id} /><button className="text-xs text-red-300">Excluir</button></form></li>)}
      </ul>
    </div>
  );
}
