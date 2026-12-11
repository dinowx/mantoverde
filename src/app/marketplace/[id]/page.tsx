import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase/auth";
import { deleteListing, reportListing, startConversation, toggleFavorite } from "@/features/marketplace/actions";

const btn = "rounded-md border border-white/20 px-4 py-2 text-sm hover:border-accent";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  const { data: l } = await sb.from("listings").select("*, listing_images(url,sort_order), profiles(username)").eq("id", id).maybeSingle();
  if (!l) notFound();
  const owner = user?.id === l.seller_id;
  const { data: fav } = user ? await sb.from("listing_favorites").select("listing_id").eq("listing_id", id).eq("user_id", user.id).maybeSingle() : { data: null };
  const imgs = [...(l.listing_images ?? [])].sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order);
  const ok = (await searchParams).ok;
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2">
      <div className="space-y-3">
        {imgs.map((i: { url: string }) => <div key={i.url} className="relative aspect-square overflow-hidden rounded-xl bg-surface"><Image src={i.url} alt={l.title} fill sizes="50vw" className="object-cover" /></div>)}
      </div>
      <div>
        {ok && <p role="status" className="mb-3 rounded bg-brand/20 p-3 text-sm text-brand-soft">{ok}</p>}
        {l.status !== "active" && <p className="mb-3 rounded bg-yellow-500/15 p-3 text-sm text-yellow-200">Status: {l.status} (visível só para você e a moderação).</p>}
        <h1 className="font-display text-4xl font-extrabold">{l.title}</h1>
        <p className="mt-2 font-display text-3xl text-brand-soft">{l.type === "trade" ? "Troca" : l.price != null ? `R$ ${Number(l.price).toFixed(2)}` : "A combinar"}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          {[["Temporada", l.season], ["Tamanho", l.size], ["Estado", l.condition], ["Autenticidade", l.authenticity], ["Local", l.approx_location], ["Vendedor", l.profiles?.username && `@${l.profiles.username}`]].map(([k, v]) => v ? <div key={k as string}><dt className="text-xs text-muted">{k}</dt><dd>{v}</dd></div> : null)}
        </dl>
        {l.description && <p className="mt-4 whitespace-pre-line text-muted">{l.description}</p>}
        <p className="mt-6 rounded-lg border border-accent/30 bg-surface-2 p-3 text-xs text-muted">Segurança: o site não processa pagamentos. Peça fotos extras e detalhes de autenticidade, prefira meios de pagamento com proteção e nunca envie dinheiro antecipado a desconhecidos. Falsificações vendidas como originais são proibidas e podem levar ao banimento.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {owner ? (<>
            <Link href={`/marketplace/${id}/editar`} className={btn}>Editar</Link>
            <form action={deleteListing}><input type="hidden" name="id" value={id} /><button className={`${btn} text-red-300`}>Excluir</button></form>
          </>) : user ? (<>
            <form action={startConversation}><input type="hidden" name="id" value={id} /><button className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-void">Falar com o vendedor</button></form>
            <form action={toggleFavorite}><input type="hidden" name="id" value={id} /><button className={btn}>{fav ? "★ Favoritado" : "☆ Favoritar"}</button></form>
          </>) : <Link href="/entrar" className={btn}>Entre para contatar</Link>}
        </div>
        {user && !owner && (
          <form action={reportListing} className="mt-6 space-y-2">
            <input type="hidden" name="id" value={id} />
            <label className="block text-xs text-muted">Denunciar anúncio<input name="reason" required minLength={5} placeholder="Motivo (falsificação, golpe, fotos falsas...)" className="mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-2 text-sm" /></label>
            <button className="text-xs text-muted hover:text-ink">Enviar denúncia</button>
          </form>)}
      </div>
    </div>
  );
}
