import Image from "next/image";
import Link from "next/link";

export type Row = { status: "have" | "had" | "want"; shirts: { id: string; slug: string; title: string; year: number | null; season: string | null; main_image_url: string } };
type Props = { username: string; isPublic: boolean; rows: Row[]; achievements: { title: string; description: string | null }[]; favoriteId?: string | null };

const TABS = [["have", "Tenho atualmente"], ["had", "Já tive"], ["want", "Quero ter"]] as const;

export function CollectionView({ username, isPublic, rows, achievements, favoriteId }: Props) {
  const have = rows.filter((r) => r.status === "have");
  const decades = [...new Set(have.map((r) => r.shirts.year && Math.floor(r.shirts.year / 10) * 10).filter(Boolean))].sort() as number[];
  const fav = rows.find((r) => r.shirts.id === favoriteId)?.shirts;
  return (
    <>
      <div className="flex flex-wrap items-center gap-6">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-deep font-display text-3xl font-extrabold">{username[0]?.toUpperCase()}</div>
        <div>
          <h1 className="font-display text-4xl font-extrabold">@{username}</h1>
          <p className="text-sm text-muted">{have.length} camisa(s) na coleção · {decades.length ? decades.map((d) => `${d}s`).join(", ") : "nenhuma década ainda"} · coleção {isPublic ? "pública" : "privada"}</p>
        </div>
        {fav && <Link href={`/camisa/${fav.slug}`} className="ml-auto text-sm text-accent hover:underline">Favorita: {fav.title}</Link>}
      </div>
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
