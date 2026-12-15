import { notFound } from "next/navigation";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
import { CollectionView, type Row } from "@/components/collection/CollectionView";
import { supabaseAuth } from "@/lib/supabase/auth";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return { title: `@${(await params).username}` };
}

export default async function Page({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ erro?: string }> }) {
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
  const auth = await supabaseAuth();
  const { data: { user } } = await auth.auth.getUser();
  const [{ count: likeCount }, { data: liked }] = await Promise.all([
    sb.from("collection_likes").select("*", { count: "exact", head: true }).eq("collection_owner_id", p.id),
    user ? auth.from("collection_likes").select("collection_owner_id").eq("collection_owner_id", p.id).eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const achievements = (ach ?? []).map((a) => (a as unknown as { achievements: { title: string; description: string | null } }).achievements);
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {sp.erro && <p role="alert" className="mb-4 rounded bg-red-500/15 p-3 text-sm text-red-300">{sp.erro}</p>}
      <CollectionView username={p.username} isPublic={p.collection_public} rows={(rows ?? []) as unknown as Row[]} achievements={achievements} favoriteId={p.favorite_shirt_id} profileId={p.id} liked={!!liked} likeCount={likeCount ?? 0} loggedIn={!!user} />
      {!p.collection_public && <p className="mt-8 text-muted">Este colecionador mantém a coleção privada.</p>}
    </div>
  );
}
