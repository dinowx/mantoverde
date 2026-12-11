import { requireRole } from "@/lib/auth/permissions";
import { importCsv } from "@/features/admin/actions";
export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-4xl font-extrabold">Importar CSV</h1>
      <p className="mt-2 text-sm text-muted">Colunas: <code>slug,title,year,season,manufacturer,sponsor,category,description,trivia,video_url,image_url</code>. Categoria: home, away ou third. Separador vírgula ou ponto e vírgula. Itens entram como rascunho e o slug existente é atualizado. Sem <code>image_url</code>, a ilustração fica provisória até você enviar a arte original pela edição da camisa.</p>
      {sp.ok && <p role="status" className="mt-4 rounded bg-brand/20 p-3 text-sm text-brand-soft">{sp.ok}</p>}
      {sp.erro && <p role="alert" className="mt-4 rounded bg-red-500/15 p-3 text-sm text-red-300">{sp.erro}</p>}
      <form action={importCsv} className="mt-6 space-y-3">
        <input name="csv" type="file" accept=".csv,text/csv" required className="w-full rounded-md border border-white/15 bg-surface p-2 text-sm" />
        <button className="rounded-md bg-brand px-6 py-3 font-semibold text-void">Importar</button>
      </form>
    </div>
  );
}
