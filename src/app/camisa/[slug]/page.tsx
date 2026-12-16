import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getShirts, CATEGORY_LABEL } from "@/lib/shirts";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";
import { Comments } from "@/components/shirt/Comments";
import { rateShirt } from "@/features/ratings/actions";
import { setCollectionStatus } from "@/features/collection/actions";
import { getYouTubeVideoId } from "@/lib/youtube";
import { RareShirtQuiz } from "@/components/shirt/RareShirtQuiz";
import { publicRareQuizSchema } from "@/lib/rare-shirts";
import { TryOnGuide } from "@/components/shirt/TryOnGuide";
import { ShirtActions } from "@/components/shirt/ShirtActions";
import { ShirtGallery } from "@/components/shirt/ShirtGallery";

type P = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getShirts()).find((s) => s.slug === slug);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = await find((await params).slug);
  if (!s) return {};
  if (s.isRare) return {
    title: "Camisa rara — quiz",
    description: "Acerte o quiz para desbloquear os detalhes desta camisa rara.",
    robots: { index: false, follow: false },
  };
  return { title: s.title, description: `${s.title} — ${s.season ?? ""}`, openGraph: { images: [s.image] } };
}

export default async function ShirtPage({ params, searchParams }: P & { searchParams: Promise<{ quiz?: string }> }) {
  const s = await find((await params).slug);
  if (!s) notFound();
  const sp = await searchParams;
  if (s.isRare) {
    const auth = await supabaseAuth();
    const { data: { user }, error: authError } = await auth.auth.getUser();
    if (authError && authError.name !== "AuthSessionMissingError") {
      throw new Error(`Não foi possível verificar seu login: ${authError.message}`);
    }
    let unlocked = false;
    if (user) {
      const { data, error } = await auth.from("shirt_unlocks").select("shirt_id")
        .eq("shirt_id", s.id).eq("user_id", user.id).maybeSingle();
      if (error) throw new Error(`Não foi possível verificar o desbloqueio: ${error.message}`);
      unlocked = !!data;
    }
    if (!unlocked) {
      const { data, error } = await auth.rpc("get_shirt_quiz", { p_shirt_id: s.id });
      if (error) throw new Error(`Não foi possível carregar o quiz: ${error.message}`);
      const parsed = publicRareQuizSchema.safeParse(data);
      if (!parsed.success) throw new Error("O quiz desta camisa rara está inválido.");
      if (parsed.data.length !== 5) {
        return (
          <div className="mx-auto max-w-7xl px-4 py-10">
            <p role="alert" className="rounded-lg border border-white/10 bg-surface p-6">O quiz desta camisa ainda está sendo preparado. Tente novamente mais tarde.</p>
          </div>
        );
      }
      return (
        <div className="mx-auto max-w-7xl px-4 py-10">
          <RareShirtQuiz shirtId={s.id} slug={s.slug} questions={parsed.data}
            loggedIn={!!user} result={sp.quiz === "incorreto" || sp.quiz === "invalido" ? sp.quiz : undefined} />
        </div>
      );
    }
  }
  let extra: { description?: string; trivia?: string; video_url?: string | null } = {};
  let gallery: { id: string; url: string; caption: string | null }[] = [];
  let myScore: number | null = null, logged = false, myStatus: string | null = null;
  let myReaction: 1 | -1 | null = null;
  if (hasSupabase) {
    const { data } = await supabaseServer().from("shirts").select("description,trivia,video_url").eq("id", s.id).maybeSingle();
    extra = data ?? {};
    const { data: images, error: galleryError } = await supabaseServer().from("shirt_images")
      .select("id,url,caption").eq("shirt_id", s.id).order("sort_order", { ascending: true });
    if (galleryError) throw new Error(`Não foi possível carregar a galeria da camisa: ${galleryError.message}`);
    gallery = images ?? [];
    const { data: { user } } = await (await supabaseAuth()).auth.getUser();
    logged = !!user;
    if (user) {
      const { data: r } = await (await supabaseAuth()).from("shirt_ratings").select("score").eq("shirt_id", s.id).eq("user_id", user.id).maybeSingle();
      myScore = r ? Number(r.score) : null;
      const { data: reaction, error: reactionError } = await (await supabaseAuth()).from("shirt_reactions")
        .select("reaction").eq("shirt_id", s.id).eq("user_id", user.id).maybeSingle();
      if (reactionError) throw new Error(`Não foi possível carregar sua reação: ${reactionError.message}`);
      myReaction = reaction?.reaction === 1 ? 1 : reaction?.reaction === -1 ? -1 : null;
      const { data: c } = await (await supabaseAuth()).from("shirt_collections").select("status").eq("shirt_id", s.id).eq("user_id", user.id).maybeSingle();
      myStatus = c?.status ?? null;
    }
  }
  const info: [string, string | null][] = [["Temporada", s.season], ["Fabricante", s.manufacturer],
    ["Patrocinador", s.sponsor], ["Categoria", CATEGORY_LABEL[s.category]]];
  const videoId = getYouTubeVideoId(extra.video_url);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "CreativeWork", name: s.title, image: s.image, ...(s.year ? { dateCreated: String(s.year) } : {}), ...(s.avg != null && s.votes > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: s.avg, bestRating: 10, worstRating: 0, ratingCount: s.votes } } : {}) }).replace(/</g, "\\u003c") }} />
      <ShirtGallery title={s.title} mainImage={s.image} images={gallery} />
      <div className="mt-10 grid gap-10 md:grid-cols-3">
        <div className="md:col-span-2">
          {s.isRare && sp.quiz === "liberada" && <p role="status" className="mb-4 rounded-md bg-brand/20 p-3 text-sm text-brand-soft">Quiz acertado! Camisa desbloqueada para sua conta.</p>}
          {s.demo && <p className="mb-2 text-xs uppercase text-accent">Dados demonstrativos fictícios</p>}
          <h1 className="font-display text-5xl font-extrabold">{s.title}</h1>
          <div className="mt-4">
            <ShirtActions shirtId={s.id} slug={s.slug} title={s.title} likes={s.likes} dislikes={s.dislikes}
              initialReaction={myReaction} demo={s.demo} />
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4">
            {info.map(([k, v]) => v && <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          {!!s.titles.length && (
            <section className="mt-6">
              <h2 className="font-display text-2xl font-bold">Títulos conquistados com esta camisa</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {s.titles.map((title) => (
                  <li key={title} className="flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 font-semibold">
                    <span aria-hidden="true">🏆</span>{title}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {extra.description && <p className="mt-6 leading-relaxed text-muted">{extra.description}</p>}
          {extra.trivia && <><h2 className="mt-6 font-display text-2xl font-bold">Curiosidades</h2><p className="mt-2 text-muted">{extra.trivia}</p></>}
        </div>
        <aside className="space-y-4 rounded-xl border border-white/10 bg-surface p-5">
          <p className="font-display text-4xl font-extrabold text-brand-soft">{s.avg != null ? s.avg.toFixed(1) : "—"}<span className="text-base text-muted"> / 10 · {s.votes} voto(s)</span></p>
          <p className="text-sm text-muted">{s.owners} têm · {s.wanters} querem</p>
          {logged && (
            <form action={setCollectionStatus} className="grid grid-cols-1 gap-2">
              <input type="hidden" name="shirtId" value={s.id} /><input type="hidden" name="slug" value={s.slug} />
              {([["have", "Tenho"], ["had", "Já tive"], ["want", "Quero ter"]] as const).map(([v, l]) => (
                <button key={v} name="status" value={v} aria-pressed={myStatus === v}
                  className={`rounded-md border py-2 text-sm ${myStatus === v ? "border-accent bg-accent/15 text-accent" : "border-white/20 hover:border-accent"}`}>{l}</button>
              ))}
              {myStatus && <button name="status" value="none" className="text-xs text-muted hover:text-ink">Remover da coleção</button>}
            </form>
          )}
          {logged ? (
            <form action={rateShirt} className="space-y-2">
              <input type="hidden" name="shirtId" value={s.id} /><input type="hidden" name="slug" value={s.slug} />
              <label className="block text-sm text-muted">Sua nota (0–10)
                <input name="score" type="number" min={0} max={10} step={0.5} required defaultValue={myScore ?? undefined}
                  className="mt-1 w-full rounded-md border border-white/15 bg-void px-3 py-2" /></label>
              <button className="w-full rounded-md bg-brand py-2 font-semibold text-void">{myScore != null ? "Alterar nota" : "Avaliar"}</button>
            </form>
          ) : <a href="/entrar" className="block rounded-md border border-white/20 py-2 text-center text-sm hover:border-accent">Entre para avaliar</a>}
        </aside>
      </div>
      <TryOnGuide imageUrl={s.image} slug={s.slug} />
      {videoId && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold">Vídeo da camisa</h2>
          <div className="mt-3 aspect-video overflow-hidden rounded-xl border border-white/10 bg-surface">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title={`Vídeo sobre ${s.title}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </section>
      )}
      <Comments shirtId={s.id} slug={s.slug} />
    </div>
  );
}
