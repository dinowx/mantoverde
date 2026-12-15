import Image from "next/image";
import Link from "next/link";
import { ShareCollectionCard } from "@/components/collection/ShareCollectionCard";
import { toggleCollectionLike } from "@/features/collection/actions";
import { startMemberConversation } from "@/features/marketplace/actions";

export type Row = { status: "have" | "had" | "want"; shirts: { id: string; slug: string; title: string; year: number | null; season: string | null; main_image_url: string } };
type Props = { username: string; isPublic: boolean; rows: Row[]; achievements: { title: string; description: string | null }[]; favoriteId?: string | null; canManageCollection?: boolean; profileId?: string; liked?: boolean; likeCount?: number; loggedIn?: boolean };

const TABS = [["have", "Tenho atualmente"], ["had", "Já tive"], ["want", "Quero ter"]] as const;

export function CollectionView({ username, isPublic, rows, achievements, favoriteId, canManageCollection = false, profileId, liked = false, likeCount = 0, loggedIn = false }: Props) {
  const have = rows.filter((r) => r.status === "have");
  const decades = [...new Set(have.map((r) => r.shirts.year && Math.floor(r.shirts.year / 10) * 10).filter(Boolean))].sort() as number[];
  const fav = rows.find((r) => r.shirts.id === favoriteId)?.shirts;
  const shareShirts = [...have]
    .sort((a, b) => Number(b.shirts.id === favoriteId) - Number(a.shirts.id === favoriteId) || (b.shirts.year ?? 0) - (a.shirts.year ?? 0))
    .slice(0, 4)
    .map((r) => r.shirts);
  return (
    <>
      <div className="flex flex-wrap items-center gap-6">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-deep font-display text-3xl font-extrabold">{username[0]?.toUpperCase()}</div>
        <div>
          <h1 className="font-display text-4xl font-extrabold">@{username}</h1>
          <p className="text-sm text-muted">{have.length} camisa(s) na coleção · {decades.length ? decades.map((d) => `${d}s`).join(", ") : "nenhuma década ainda"} · coleção {isPublic ? "pública" : "privada"}</p>
        </div>
        {profileId && !canManageCollection && isPublic && (
          <div className="ml-auto flex flex-wrap gap-2">
            {loggedIn ? (
              <>
                <form action={toggleCollectionLike}>
                  <input type="hidden" name="profileId" value={profileId} />
                  <input type="hidden" name="username" value={username} />
                  <button aria-pressed={liked} className="rounded-md border border-white/20 px-4 py-2 text-sm hover:border-accent">
                    {liked ? "♥ Curtido" : "♡ Curtir"} · {likeCount}
                  </button>
                </form>
                <form action={startMemberConversation}>
                  <input type="hidden" name="profileId" value={profileId} />
                  <input type="hidden" name="username" value={username} />
                  <button className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-void">Enviar mensagem</button>
                </form>
              </>
            ) : (
              <Link href="/entrar" className="rounded-md border border-white/20 px-4 py-2 text-sm hover:border-accent">Entre para curtir ou enviar mensagem</Link>
            )}
          </div>
        )}
        {fav && <Link href={`/camisa/${fav.slug}`} className="ml-auto text-sm text-accent hover:underline">Favorita: {fav.title}</Link>}
      </div>
      {isPublic ? (
        <ShareCollectionCard username={username} total={have.length} shirts={shareShirts} />
      ) : canManageCollection ? (
        <section className="mt-6 rounded-xl border border-accent/20 bg-surface p-5">
          <h2 className="font-display text-xl font-bold">Compartilhe sua coleção</h2>
          <p className="mt-1 text-sm text-muted">Sua coleção está privada. Para compartilhar o card e o link, torne-a pública nas configurações do perfil.</p>
          <a href="#configuracoes-do-perfil" className="mt-4 inline-flex rounded-md border border-white/20 px-5 py-3 font-semibold transition hover:border-accent hover:text-accent">
            Alterar privacidade da coleção
          </a>
        </section>
      ) : null}
      {achievements.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Conquistas">
          {achievements.map((a) => <li key={a.title} title={a.description ?? ""} className="rounded-full border border-accent/40 px-3 py-1 text-xs text-accent">🏆 {a.title}</li>)}
        </ul>
      )}
      {TABS.map(([st, label]) => {
        const list = rows.filter((r) => r.status === st);
        return (
          <section key={st} className="mt-10">
            <h2 className="font-display text-2xl font-bold">{label} <span className="text-muted">({list.length})</span></h2>
            {list.length === 0 ? <p className="mt-2 text-sm text-muted">Nada aqui ainda.</p> : (
              <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                {list.map((r) => (
                  <Link key={r.shirts.id} href={`/camisa/${r.shirts.slug}`} className="stage-bg block rounded-lg border border-white/10 p-2 hover:border-accent">
                    <div className="relative aspect-[4/5]"><Image src={r.shirts.main_image_url} alt={r.shirts.title} fill sizes="25vw" className="object-contain" /></div>
                    <p className="mt-1 truncate text-xs">{r.shirts.title}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
