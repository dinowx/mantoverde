import Link from "next/link";
import { hasSupabase } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";
import { addComment, deleteComment } from "@/features/community/actions";

export async function Comments({ shirtId, slug }: { shirtId: string; slug: string }) {
  if (!hasSupabase || shirtId.startsWith("demo-")) return null;
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  const { data } = await sb.from("comments").select("id,body,user_id,created_at,profiles(username)").eq("shirt_id", shirtId).order("created_at", { ascending: false }).limit(50);
  return (
    <section className="mt-12" aria-labelledby="coment">
      <h2 id="coment" className="font-display text-3xl font-bold">Comentários</h2>
      {user ? (
        <form action={addComment} className="mt-4 flex gap-2">
          <input type="hidden" name="shirtId" value={shirtId} /><input type="hidden" name="slug" value={slug} />
          <label htmlFor="cbody" className="sr-only">Seu comentário</label>
          <input id="cbody" name="body" required maxLength={1000} autoComplete="off" placeholder="Compartilhe uma memória ou curiosidade..." className="w-full rounded-md border border-white/15 bg-surface px-3 py-2" />
          <button className="rounded-md bg-brand px-5 font-semibold text-void">Comentar</button>
        </form>
      ) : <p className="mt-4 text-sm text-muted"><Link href="/entrar" className="text-accent">Entre</Link> para comentar.</p>}
      <ul className="mt-6 space-y-3">
        {(data ?? []).map((c) => (
          <li key={c.id} className="rounded-lg border border-white/10 bg-surface p-3 text-sm">
            <p className="text-xs text-muted">@{(c as unknown as { profiles: { username: string } | null }).profiles?.username ?? "usuário"}</p>
            <p className="mt-1 whitespace-pre-line">{c.body}</p>
            {user?.id === c.user_id && <form action={deleteComment} className="mt-1"><input type="hidden" name="id" value={c.id} /><input type="hidden" name="slug" value={slug} /><button className="text-xs text-muted hover:text-ink">Excluir</button></form>}
          </li>))}
      </ul>
    </section>
  );
}
