import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
import { getShirtsForViewer } from "@/lib/shirts";
import { ShirtGrid } from "@/components/shirt/ShirtGrid";
export const metadata = { title: "História", description: "Linha do tempo dos uniformes e da história do clube, por período." };

export default async function Page() {
  const all = (await getShirtsForViewer({ sort: "recent" })).filter((shirt) => shirt.isUnlocked);
  let eras: { id: number; title: string; start_year: number; end_year: number | null; context: string | null }[] = [];
  let events: { id: string; era_id: number; year: number; title: string; body: string | null; source_url: string | null }[] = [];
  if (hasSupabase) {
    const sb = supabaseServer();
    eras = (await sb.from("eras").select("id,title,start_year,end_year,context").order("sort_order")).data ?? [];
    events = (await sb.from("historical_events").select("id,era_id,year,title,body,source_url").eq("is_published", true).order("year")).data ?? [];
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-5xl font-extrabold">História</h1>
      {!hasSupabase && <p className="mt-4 text-muted">Configure o Supabase e rode a migração 0005 para exibir os períodos.</p>}
      <ol className="mt-10 space-y-12 border-l border-accent/40 pl-6">
        {eras.map((e) => {
          const ev = events.filter((x) => x.era_id === e.id);
          const shirts = all.filter((s) => s.year != null && s.year >= e.start_year && (e.end_year == null || s.year < e.end_year));
          return (
            <li key={e.id} className="relative">
              <span aria-hidden className="absolute -left-[31px] top-2 h-3 w-3 rounded-full bg-accent" />
              <h2 className="font-display text-3xl font-bold">{e.title}</h2>
              {e.context && <p className="mt-2 text-muted">{e.context}</p>}
              {ev.length > 0 && <ul className="mt-4 space-y-2 text-sm">{ev.map((x) => (
                <li key={x.id}><strong>{x.year} — {x.title}</strong>{x.body && <span className="text-muted"> {x.body}</span>}
                  {x.source_url && <> <a href={x.source_url} rel="noopener noreferrer nofollow" target="_blank" className="text-accent hover:underline">[fonte]</a></>}</li>))}</ul>}
              {shirts.length > 0 && <div className="mt-4"><p className="mb-2 text-xs uppercase text-muted">Camisas do período</p><ShirtGrid shirts={shirts.slice(0, 8)} /></div>}
              {!e.context && ev.length === 0 && shirts.length === 0 && <p className="mt-2 text-sm text-muted">Conteúdo deste período ainda não cadastrado.</p>}
            </li>);
        })}
      </ol>
    </div>
  );
}
