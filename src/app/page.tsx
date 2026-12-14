import Link from "next/link";
import { brand } from "@/config/brand.config";
import { HoloStage } from "@/components/stage/HoloStage";
import { ShirtGrid } from "@/components/shirt/ShirtGrid";
import { ButtonLink } from "@/components/ui/Button";
import { RecentListings } from "@/components/marketplace/RecentListings";
import { getShirtsForViewer } from "@/lib/shirts";

function Section({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-3xl font-bold">{title}</h2>
        <Link href={href} className="text-sm text-accent hover:underline">Ver todas</Link>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default async function Home() {
  const [recent, rated, popular, wanted] = await Promise.all([
    getShirtsForViewer({ sort: "recent" }), getShirtsForViewer({ sort: "rating" }), getShirtsForViewer({ sort: "popular" }), getShirtsForViewer(),
  ]);
  const desired = [...wanted].sort((a, b) => b.wanters - a.wanters);
  const hero = wanted.find((s) => s.featured && s.isUnlocked) ?? rated.find((s) => s.isUnlocked);
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 md:grid-cols-2">
        <div>
          <p className="text-sm uppercase tracking-widest text-accent">Museu digital</p>
          <h1 className="mt-3 font-display text-5xl font-extrabold leading-none md:text-7xl">{brand.tagline}</h1>
          <p className="mt-4 max-w-md text-muted">Explore a evolução dos uniformes, avalie, monte sua coleção e negocie com outros colecionadores.</p>
          <form action="/museu" role="search" className="mt-6 flex max-w-md gap-2">
            <label htmlFor="q" className="sr-only">Pesquisar camisas</label>
            <input id="q" name="q" placeholder="Pesquisar por ano, patrocinador..." className="w-full rounded-md border border-white/15 bg-surface px-4 py-3 outline-none focus:border-accent" />
            <button className="rounded-md bg-brand px-5 font-semibold text-void hover:bg-brand-soft">Buscar</button>
          </form>
          <div className="mt-6 flex gap-3">
            <ButtonLink href="/museu">Entrar no museu</ButtonLink>
            <ButtonLink href="/cadastrar" variant="ghost">Criar coleção</ButtonLink>
          </div>
        </div>
        {hero && <HoloStage src={hero.image} alt={hero.title} />}
      </section>
      <Section title="Mais bem avaliadas" href="/museu?sort=rating"><ShirtGrid shirts={rated.slice(0, 4)} /></Section>
      <Section title="Mais populares" href="/museu?sort=popular"><ShirtGrid shirts={popular.slice(0, 4)} /></Section>
      <Section title="Últimos modelos cadastrados" href="/museu"><ShirtGrid shirts={recent.slice(0, 4)} /></Section>
      <Section title="Mais desejadas" href="/museu"><ShirtGrid shirts={desired.slice(0, 4)} /></Section>
      <RecentListings />
      <section className="mx-auto mt-16 max-w-7xl px-4">
        <div className="rounded-2xl border border-accent/30 bg-surface-2 p-8 text-center">
          <h2 className="font-display text-3xl font-bold">Monte sua coleção</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">Avalie camisas, marque as que você tem e participe da comunidade.</p>
          <div className="mt-5 flex justify-center"><ButtonLink href="/cadastrar">Criar conta grátis</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
