import { redirect } from "next/navigation";
import { hasSupabase } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";
import { CollectionView, type Row } from "@/components/collection/CollectionView";
import { updateProfile } from "@/features/collection/actions";

export const metadata = { title: "Minha coleção" };
const f = "mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-2";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  if (!hasSupabase) return <p className="p-10 text-muted">Configure o Supabase (.env.local) para usar a coleção.</p>;
  const sp = await searchParams;
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar?erro=Entre para ver sua coleção.");
  const [{ data: profile }, { data: rows }, { data: ach }] = await Promise.all([
    sb.from("profiles").select("username,collection_public,favorite_shirt_id").eq("id", user.id).single(),
    sb.from("shirt_collections").select("status, shirts(id,slug,title,year,season,main_image_url)").eq("user_id", user.id),
    sb.from("user_achievements").select("achievements(title,description)").eq("user_id", user.id),
  ]);
  const list = (rows ?? []) as unknown as Row[];
  const achievements = (ach ?? []).map((a) => (a as unknown as { achievements: { title: string; description: string | null } }).achievements);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {sp.erro && <p role="alert" className="mb-4 rounded bg-red-500/15 p-3 text-sm text-red-300">{sp.erro}</p>}
      {sp.ok && <p role="status" className="mb-4 rounded bg-brand/20 p-3 text-sm text-brand-soft">{sp.ok}</p>}
      <CollectionView username={profile?.username ?? ""} isPublic={!!profile?.collection_public} rows={list} achievements={achievements} favoriteId={profile?.favorite_shirt_id} canManageCollection />
      <form id="configuracoes-do-perfil" action={updateProfile} className="mt-12 max-w-md space-y-3 rounded-xl border border-white/10 bg-surface p-5">
        <h2 className="font-display text-2xl font-bold">Configurações do perfil</h2>
        <label className="block text-sm text-muted">Nome de usuário<input name="username" defaultValue={profile?.username} required className={f} /></label>
        <label className="block text-sm text-muted">Camisa favorita
          <select name="favorite" defaultValue={profile?.favorite_shirt_id ?? ""} className={f}>
            <option value="">Nenhuma</option>
            {list.map((r) => <option key={r.shirts.id} value={r.shirts.id}>{r.shirts.title}</option>)}
          </select></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="public" defaultChecked={!!profile?.collection_public} /> Coleção pública</label>
        <button className="rounded-md bg-brand px-5 py-2 font-semibold text-void">Salvar</button>
      </form>
    </div>
  );
}
