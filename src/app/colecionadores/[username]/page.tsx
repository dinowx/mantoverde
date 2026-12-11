import { notFound } from "next/navigation";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
import { CollectionView, type Row } from "@/components/collection/CollectionView";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return { title: `@${(await params).username}` };
}

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!hasSupabase) notFound();
  const sb = supabaseServer();
  const { data: p } = await sb.from("profiles").select("id,username,collection_public,favorite_shirt_id").eq("username", username).maybeSingle();
  if (!p) notFound();
  // RLS já bloqueia as linhas de coleções privadas; a checagem abaixo evita buscas inúteis.
  const [{ data: rows }, { data: ach }] = await Promise.all([
    p.collection_public ? sb.from("shirt_collections").select("status, shirts(id,slug,title,year,season,main_image_url)").eq("user_id", p.id) : Promise.resolve({ data: [] }),
    sb.from("user_achievements").select("achievements(title,description)").eq("user_id", p.id),
  ]);
  const achievements = (ach ?? []).map((a) => (a as unknown as { achievements: { title: string; description: string | null } }).achievements);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <CollectionView username={p.username} isPublic={p.collection_public} rows={(rows ?? []) as unknown as Row[]} achievements={achievements} favoriteId={p.favorite_shirt_id} />
      {!p.collection_public && <p className="mt-8 text-muted">Este colecionador mantém a coleção privada.</p>}
    </div>
  );
}
