import { ShirtCard } from "./ShirtCard";
import { getMyShirtReactions, type Shirt } from "@/lib/shirts";

export async function ShirtGrid({ shirts }: { shirts: Shirt[] }) {
  if (!shirts.length) return <p className="py-12 text-center text-muted">Nenhuma camisa encontrada com esses filtros.</p>;
  const reactions = await getMyShirtReactions(shirts.map((shirt) => shirt.id));
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {shirts.map((s) => (
        <ShirtCard key={s.id} s={{ shirtId: s.id, slug: s.slug, title: s.title, season: s.season ?? String(s.year ?? ""),
          image: s.image, manufacturer: s.manufacturer ?? undefined, avg: s.avg, votes: s.votes, demo: s.demo,
          likes: s.likes, dislikes: s.dislikes, reaction: reactions.get(s.id) ?? null,
          titles: s.titles, isRare: s.isRare, isUnlocked: s.isUnlocked }} />
      ))}
    </div>
  );
}
