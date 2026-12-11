import Image from "next/image";
import Link from "next/link";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";

export async function RecentListings() {
  if (!hasSupabase) return null;
  const { data } = await supabaseServer().from("listings").select("id,title,price,type,size,listing_images(url,sort_order)").eq("status", "active").order("created_at", { ascending: false }).limit(4);
  if (!data?.length) return null;
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-3xl font-bold">Anúncios recentes</h2>
        <Link href="/marketplace" className="text-sm text-accent hover:underline">Ver marketplace</Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {data.map((l) => {
          const img = [...(l.listing_images ?? [])].sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)[0]?.url;
          return (
            <Link key={l.id} href={`/marketplace/${l.id}`} className="overflow-hidden rounded-xl border border-white/10 bg-surface hover:border-accent">
              <div className="relative aspect-square bg-surface-2">{img && <Image src={img} alt={l.title} fill sizes="25vw" className="object-cover" />}</div>
              <div className="p-3"><h3 className="truncate font-semibold">{l.title}</h3>
                <p className="font-display text-xl text-brand-soft">{l.type === "trade" ? "Troca" : l.price != null ? `R$ ${Number(l.price).toFixed(2)}` : "A combinar"}</p></div>
            </Link>);
        })}
      </div>
    </section>
  );
}
