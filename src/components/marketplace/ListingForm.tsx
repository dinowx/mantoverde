const f = "mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-2 text-sm";
const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block text-sm text-muted">{t}{children}</label>;
type D = Partial<Record<"id" | "title" | "season" | "size" | "condition" | "price" | "description" | "approx_location" | "authenticity" | "type", string | number | null>>;

export function ListingForm({ action, d = {}, withPhotos = true, erro }: { action: (fd: FormData) => Promise<void>; d?: D; withPhotos?: boolean; erro?: string }) {
  return (
    <form action={action} className="mx-auto max-w-xl space-y-4 px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">{d.id ? "Editar anúncio" : "Novo anúncio"}</h1>
      {erro && <p role="alert" className="rounded bg-red-500/15 p-3 text-sm text-red-300">{erro}</p>}
      <p className="rounded-lg border border-accent/30 bg-surface-2 p-3 text-xs text-muted">Use apenas fotos reais da peça. Informe com honestidade se é original, réplica ou não oficial. Anúncios passam por moderação. O site não processa pagamentos.</p>
      {d.id && <input type="hidden" name="id" value={d.id} />}
      <L t="Título"><input name="title" required minLength={5} defaultValue={d.title ?? ""} className={f} /></L>
      <L t="Ano ou temporada"><input name="season" defaultValue={d.season ?? ""} className={f} /></L>
      <div className="grid grid-cols-2 gap-3">
        <L t="Tamanho"><select name="size" defaultValue={d.size ?? "M"} className={f}>{["PP", "P", "M", "G", "GG", "XG"].map((s) => <option key={s}>{s}</option>)}</select></L>
        <L t="Estado"><select name="condition" defaultValue={d.condition ?? "Bom"} className={f}>{["Novo com etiqueta", "Excelente", "Bom", "Regular", "Desgastado"].map((s) => <option key={s}>{s}</option>)}</select></L>
        <L t="Tipo"><select name="type" defaultValue={d.type ?? "sale"} className={f}><option value="sale">Venda</option><option value="trade">Troca</option></select></L>
        <L t="Autenticidade"><select name="authenticity" defaultValue={d.authenticity ?? "original"} className={f}><option value="original">Original</option><option value="replica">Réplica</option><option value="unofficial">Não oficial</option></select></L>
        <L t="Preço (R$)"><input name="price" type="number" min={0} step="0.01" defaultValue={d.price ?? ""} className={f} /></L>
        <L t="Localização aproximada"><input name="approx_location" placeholder="Cidade/UF" defaultValue={d.approx_location ?? ""} className={f} /></L>
      </div>
      <L t="Descrição"><textarea name="description" rows={4} maxLength={2000} defaultValue={d.description ?? ""} className={f} /></L>
      {withPhotos && <L t="Fotos reais (1 a 5, JPG/PNG/WebP até 5 MB)"><input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required className={f} /></L>}
      <button className="rounded-md bg-brand px-6 py-3 font-semibold text-void hover:bg-brand-soft">{d.id ? "Salvar" : "Publicar"}</button>
    </form>
  );
}
