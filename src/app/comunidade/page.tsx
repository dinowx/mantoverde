import Link from "next/link";
import { RecentListings } from "@/components/marketplace/RecentListings";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";

export const metadata = {
  title: "Comunidade",
  description: "Acompanhe comentários, avaliações e coleções dos torcedores no Manto Verde.",
};

type Activity = {
  id: string;
  kind: "comment" | "rating";
  createdAt: string;
  username: string;
  slug: string;
  shirtTitle: string;
  body?: string;
  score?: number;
};

type JoinedShirt = { slug: string; title: string; is_rare: boolean } | null;
type JoinedProfile = { username: string } | null;
type CommentRow = { id: string; body: string; created_at: string; shirts: JoinedShirt; profiles: JoinedProfile };
type RatingRow = { id: string; score: number; updated_at: string; shirts: JoinedShirt; profiles: JoinedProfile };

export default async function CommunityPage() {
  let activity: Activity[] = [];
  let collectors: { username: string; count: number }[] = [];

  if (hasSupabase) {
    const sb = supabaseServer();
    const [commentsResult, ratingsResult, profilesResult] = await Promise.all([
      sb.from("comments")
        .select("id,body,created_at,shirts!inner(slug,title,is_rare),profiles(username)")
        .eq("is_hidden", false)
        .eq("shirts.is_rare", false)
        .order("created_at", { ascending: false })
        .limit(8),
      sb.from("shirt_ratings")
        .select("id,score,updated_at,shirts!inner(slug,title,is_rare),profiles(username)")
        .eq("shirts.is_rare", false)
        .order("updated_at", { ascending: false })
        .limit(8),
      sb.from("profiles")
        .select("id,username,collection_public")
        .eq("collection_public", true)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    if (commentsResult.error) throw new Error(`Não foi possível carregar os comentários: ${commentsResult.error.message}`);
    if (ratingsResult.error) throw new Error(`Não foi possível carregar as avaliações: ${ratingsResult.error.message}`);
    if (profilesResult.error) throw new Error(`Não foi possível carregar os colecionadores: ${profilesResult.error.message}`);

    const comments = (commentsResult.data ?? []) as unknown as CommentRow[];
    const ratings = (ratingsResult.data ?? []) as unknown as RatingRow[];
    activity = [
      ...comments.flatMap((row): Activity[] => {
        if (!row.shirts || row.shirts.is_rare) return [];
        return [{
          id: row.id,
          kind: "comment",
          createdAt: row.created_at,
          username: row.profiles?.username ?? "torcedor",
          slug: row.shirts.slug,
          shirtTitle: row.shirts.title,
          body: row.body,
        }];
      }),
      ...ratings.flatMap((row): Activity[] => {
        if (!row.shirts || row.shirts.is_rare) return [];
        return [{
          id: row.id,
          kind: "rating",
          createdAt: row.updated_at,
          username: row.profiles?.username ?? "torcedor",
          slug: row.shirts.slug,
          shirtTitle: row.shirts.title,
          score: Number(row.score),
        }];
      }),
    ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 10);

    const profiles = profilesResult.data ?? [];
    if (profiles.length) {
      const collectionsResult = await sb.from("shirt_collections")
        .select("user_id")
        .in("user_id", profiles.map((profile) => profile.id))
        .eq("status", "have")
        .limit(1000);
      if (collectionsResult.error) throw new Error(`Não foi possível carregar as coleções públicas: ${collectionsResult.error.message}`);

      const collectionCounts = new Map<string, number>();
      for (const row of collectionsResult.data ?? []) {
        collectionCounts.set(row.user_id, (collectionCounts.get(row.user_id) ?? 0) + 1);
      }
      collectors = profiles
        .map((profile) => ({ username: profile.username, count: collectionCounts.get(profile.id) ?? 0 }))
        .filter((collector) => collector.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <section className="rounded-2xl border border-accent/20 bg-gradient-to-br from-surface-2 to-surface p-6 md:p-10">
        <p className="text-sm font-bold uppercase tracking-widest text-brand-soft">Manto Verde · Comunidade</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold">A torcida também faz a história</h1>
        <p className="mt-3 max-w-2xl text-muted">Veja o que os colecionadores estão comentando, descubra novas coleções e participe da conversa sobre os mantos alviverdes.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/museu" className="rounded-md bg-brand px-5 py-3 font-semibold text-void hover:bg-brand-soft">Explorar camisas</Link>
          <Link href="#collectors" className="rounded-md border border-white/20 px-5 py-3 font-semibold hover:border-accent">Conhecer colecionadores</Link>
        </div>
      </section>

      {!hasSupabase ? (
        <p className="mt-8 rounded-xl border border-white/10 bg-surface p-6 text-muted">Configure o Supabase para exibir as conversas e coleções da comunidade.</p>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
          <section aria-labelledby="activity-heading">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-brand-soft">Mural da torcida</p>
                <h2 id="activity-heading" className="mt-1 font-display text-3xl font-bold">Atividade recente</h2>
              </div>
              <Link href="/museu" className="text-sm text-accent hover:underline">Ver camisas</Link>
            </div>
            {activity.length ? (
              <ul className="mt-5 space-y-3">
                {activity.map((item) => (
                  <li key={`${item.kind}-${item.id}`} className="rounded-xl border border-white/10 bg-surface p-4">
                    <p className="text-sm text-muted">
                      <Link href={`/colecionadores/${encodeURIComponent(item.username)}`} className="font-semibold text-ink hover:text-accent">@{item.username}</Link>
                      {item.kind === "comment" ? " comentou sobre " : " avaliou "}
                      <Link href={`/camisa/${item.slug}`} className="font-semibold text-accent hover:underline">{item.shirtTitle}</Link>
                    </p>
                    {item.kind === "comment"
                      ? <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{item.body}</p>
                      : <p className="mt-2 font-display text-2xl font-bold text-brand-soft">★ {item.score?.toFixed(1)} / 10</p>}
                    <time dateTime={item.createdAt} className="mt-3 block text-xs text-muted">
                      {new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(item.createdAt))}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-surface p-6">
                <p className="font-semibold">O mural está começando.</p>
                <p className="mt-1 text-sm text-muted">Seja o primeiro a compartilhar uma lembrança ou avaliar uma camisa.</p>
                <Link href="/museu" className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">Escolher uma camisa</Link>
              </div>
            )}
          </section>

          <aside id="collectors">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-soft">Coleções públicas</p>
            <h2 className="mt-1 font-display text-3xl font-bold">Colecionadores em destaque</h2>
            {collectors.length ? (
              <ul className="mt-5 space-y-3">
                {collectors.map((collector) => (
                  <li key={collector.username}>
                    <Link href={`/colecionadores/${encodeURIComponent(collector.username)}`} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-surface p-4 hover:border-accent/50">
                      <span className="font-semibold">@{collector.username}</span>
                      <span className="text-sm text-muted">{collector.count} {collector.count === 1 ? "camisa" : "camisas"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed border-white/15 bg-surface p-5 text-sm text-muted">As coleções públicas vão aparecer aqui. Monte a sua e inaugure o mural!</p>
            )}
            <Link href="/minha-colecao" className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">Ver minha coleção</Link>
          </aside>
        </div>
      )}

      <RecentListings />
    </div>
  );
}
