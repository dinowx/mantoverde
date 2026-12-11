import Image from "next/image";
import Link from "next/link";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
export const metadata = { title: "Marketplace", description: "Compre, venda e troque camisas entre colecionadores." };
const f = "mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-2 text-sm";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  let items: { id: string; title: string; price: number | null; size: string; condition: string; season: string | null; type: string; authenticity: string; listing_images: { url: string; sort_order: number }[] }[] = [];
  if (hasSupabase) {
    let q = supabaseServer().from("listings").select("id,title,price,size,condition,season,type,authenticity,listing_images(url,sort_order)").eq("status", "active").order("created_at", { ascending: false }).limit(48);
    if (sp.q) q = q.ilike("title", `%${sp.q.replace(/[%,]/g, "")}%`);
    if (sp.size) q = q.eq("size", sp.size);
    if (sp.condition) q = q.eq("condition", sp.condition);
    if (sp.type) q = q.eq("type", sp.type);
    if (sp.year) q = q.ilike("season", `%${sp.year.replace(/[%,]/g, "")}%`);
    if (sp.max) q = q.lte("price", Number(sp.max));
    items = ((await q).data ?? []) as typeof items;
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-5xl font-extrabold">Marketplace</h1>
        <Link href="/marketplace/novo" className="rounded-md bg-brand px-4 py-2 font-semibold text-void">Anunciar</Link>
      </div>
      <p className="mt-2 text-sm text-muted">Negociação direta entre usuários. O site não processa pagamentos e não garante autenticidade. Desconfie de preços muito abaixo do mercado.</p>
      <form role="search" className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-surface p-4 md:grid-cols-6">
        <label className="col-span-2 text-xs text-muted">Busca<input name="q" defaultValue={sp.q} className={f} /></label>
        <label className="text-xs text-muted">Tamanho<select name="size" defaultValue={sp.size ?? ""} className={f}><option value="">Todos</option>{["PP", "P", "M", "G", "GG", "XG"].map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="text-xs text-muted">Ano<input name="year" defaultValue={sp.year} className={f} /></label>
        <label className="text-xs text-muted">Preço máx.<input name="max" type="number" defaultValue={sp.max} className={f} /></label>
        <label className="text-xs text-muted">Estado<select name="condition" defaultValue={sp.condition ?? ""} className={f}><option value="">Todos</option>{["Novo com etiqueta", "Excelente", "Bom", "Regular", "Desgastado"].map((s) => <option key={s}>{s}</option>)}</select></label>
        <button className="col-span-2 rounded-md bg-brand py-2 font-semibold text-void md:col-span-6">Filtrar</button>
      </form>
      {!hasSupabase && <p className="mt-8 text-muted">Configure o Supabase para usar o marketplace.</p>}
      {hasSupabase && items.length === 0 && <p className="mt-8 text-muted">Nenhum anúncio ativo encontrado.</p>}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((l) => {
          const img = [...l.listing_images].sort((a, b) => a.sort_order - b.sort_order)[0]?.url;
          return (
            <Link key={l.id} href={`/marketplace/${l.id}`} className="overflow-hidden rounded-xl border border-white/10 bg-surface hover:border-accent">
              <div className="relative aspect-square bg-surface-2">{img && <Image src={img} alt={l.title} fill sizes="25vw" className="object-cover" />}</div>
              <div className="p-3"><h2 className="truncate font-semibold">{l.title}</h2>
                <p className="text-xs text-muted">{l.size} · {l.condition} · {l.authenticity}</p>
                <p className="mt-1 font-display text-xl text-brand-soft">{l.type === "trade" ? "Troca" : l.price != null ? `R$ ${Number(l.price).toFixed(2)}` : "A combinar"}</p></div>
            </Link>);
        })}
      </div>
    </div>
  );
}
