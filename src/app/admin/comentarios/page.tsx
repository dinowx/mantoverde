import { requireRole } from "@/lib/auth/permissions";
import { setCommentHidden } from "@/features/admin/actions";
export default async function Page() {
  const { sb } = await requireRole(["admin", "moderator"]);
  const { data } = await sb.from("comments").select("id,body,is_hidden,profiles(username)").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold">Comentários</h1>
      <ul className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {(data ?? []).length === 0 && <li className="p-4 text-muted">Nenhum comentário.</li>}
        {(data ?? []).map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
            <span className="flex-1">@{(c as unknown as { profiles: { username: string } | null }).profiles?.username}: {c.body} {c.is_hidden && <em className="text-xs text-muted">(oculto)</em>}</span>
            <form action={setCommentHidden} className="flex gap-2"><input type="hidden" name="id" value={c.id} /><input type="hidden" name="hide" value={String(!c.is_hidden)} />
              <button className="rounded border border-white/20 px-2 py-1 text-xs">{c.is_hidden ? "Reexibir" : "Ocultar"}</button>
              <button name="delete" value="1" className="rounded border border-white/20 px-2 py-1 text-xs text-red-300">Excluir</button></form>
          </li>))}
      </ul>
    </>
  );
}
