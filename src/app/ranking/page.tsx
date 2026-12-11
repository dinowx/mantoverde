import { getShirts } from "@/lib/shirts";
import { ShirtGrid } from "@/components/shirt/ShirtGrid";
export const metadata = { title: "Ranking" };
export default async function Ranking() {
  const all = await getShirts({ sort: "rating" });
  const decades = [...new Set(all.map((s) => s.year && Math.floor(s.year / 10) * 10).filter(Boolean))].sort().reverse() as number[];
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-5xl font-extrabold">Ranking geral</h1>
      <div className="mt-6"><ShirtGrid shirts={all.slice(0, 8)} /></div>
      {decades.map((d) => (
        <section key={d} className="mt-12">
          <h2 className="font-display text-3xl font-bold">Anos {d}</h2>
          <div className="mt-4"><ShirtGrid shirts={all.filter((s) => s.year && Math.floor(s.year / 10) * 10 === d).slice(0, 4)} /></div>
        </section>
      ))}
    </div>
  );
}
