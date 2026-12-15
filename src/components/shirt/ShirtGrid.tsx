import { ShirtCard } from "./ShirtCard";
import type { Shirt } from "@/lib/shirts";

export function ShirtGrid({ shirts }: { shirts: Shirt[] }) {
  if (!shirts.length) return <p className="py-12 text-center text-muted">Nenhuma camisa encontrada com esses filtros.</p>;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {shirts.map((s) => (
        <ShirtCard key={s.id} s={{ slug: s.slug, title: s.title, season: s.season ?? String(s.year ?? ""),
          image: s.image, manufacturer: s.manufacturer ?? undefined, avg: s.avg, votes: s.votes, demo: s.demo,
          titles: s.titles, isRare: s.isRare, isUnlocked: s.isUnlocked }} />
      ))}
    </div>
  );
}
