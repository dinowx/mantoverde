import type { Metadata } from "next";
import { getShirtsForViewer, uniq, CATEGORY_LABEL, type Filters } from "@/lib/shirts";
import { ShirtGrid } from "@/components/shirt/ShirtGrid";

export const metadata: Metadata = {
  title: "Museu de camisas",
  description: "Catálogo histórico dos uniformes, com filtros por década, fabricante, patrocinador e categoria.",
};

const field = "w-full rounded-md border border-white/15 bg-surface px-3 py-2 text-sm outline-none focus:border-accent";

export default async function Museu({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const f: Filters = { q: sp.q, decade: sp.decade, year: sp.year, manufacturer: sp.manufacturer,
    sponsor: sp.sponsor, category: sp.category, sort: (sp.sort as Filters["sort"]) || "recent" };
  const [shirts, all] = await Promise.all([getShirtsForViewer(f), getShirtsForViewer()]);
  const visible = all.filter((s) => s.isUnlocked);
  const decades = [...new Set(visible.map((s) => s.year && Math.floor(s.year / 10) * 10).filter(Boolean))].sort() as number[];
  const years = [...new Set(visible.map((s) => s.year).filter(Boolean))].sort() as number[];

  const Select = ({ name, label, opts }: { name: string; label: string; opts: [string, string][] }) => (
    <label className="text-xs text-muted">{label}
      <select name={name} defaultValue={sp[name] ?? ""} className={`${field} mt-1`}>
        <option value="">Todos</option>
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-5xl font-extrabold">Museu de camisas</h1>
      <p className="mt-2 text-muted">{shirts.length} camisa(s) encontrada(s)</p>
      <form className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-surface p-4 md:grid-cols-4 lg:grid-cols-8" role="search">
        <label className="col-span-2 text-xs text-muted">Busca
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Título, patrocinador..." className={`${field} mt-1`} />
        </label>
        <Select name="decade" label="Década" opts={decades.map((d) => [String(d), `${d}s`])} />
        <Select name="year" label="Ano" opts={years.map((y) => [String(y), String(y)])} />
        <Select name="manufacturer" label="Fabricante" opts={uniq(visible, "manufacturer").map((m) => [m, m])} />
        <Select name="sponsor" label="Patrocinador" opts={uniq(visible, "sponsor").map((m) => [m, m])} />
        <Select name="category" label="Categoria" opts={Object.entries(CATEGORY_LABEL)} />
        <label className="text-xs text-muted">Ordenar
          <select name="sort" defaultValue={f.sort} className={`${field} mt-1`}>
            <option value="recent">Mais recentes</option>
            <option value="rating">Mais bem avaliadas</option>
            <option value="popular">Mais populares</option>
          </select>
        </label>
        <div className="col-span-2 flex gap-2 md:col-span-4 lg:col-span-8">
          <button className="rounded-md bg-brand px-5 py-2 font-semibold text-void hover:bg-brand-soft">Filtrar</button>
          <a href="/museu" className="rounded-md px-5 py-2 text-muted hover:text-ink">Limpar</a>
        </div>
      </form>
      <div className="mt-8"><ShirtGrid shirts={shirts} /></div>
    </div>
  );
}
