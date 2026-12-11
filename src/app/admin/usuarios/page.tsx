import { requireRole } from "@/lib/auth/permissions";
import { setUserRole } from "@/features/admin/actions";
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { sb } = await requireRole(["admin"]);
  const { data } = await sb.from("profiles").select("id,username,role,created_at").order("created_at", { ascending: false }).limit(200);
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold">Usuários</h1>
      {(await searchParams).erro && <p role="alert" className="mt-3 rounded bg-red-500/15 p-3 text-sm text-red-300">{(await searchParams).erro}</p>}
      <ul className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {(data ?? []).map((u) => (
          <li key={u.id} className="p-3">
            <form action={setUserRole} className="flex items-center gap-3"><input type="hidden" name="id" value={u.id} />
              <span className="flex-1 text-sm">@{u.username}</span>
              <select name="role" defaultValue={u.role} aria-label={`Papel de ${u.username}`} className="rounded border border-white/15 bg-void px-2 py-1 text-sm">
                {["user", "seller", "moderator", "admin"].map((r) => <option key={r}>{r}</option>)}</select>
              <button className="rounded border border-white/20 px-2 py-1 text-xs hover:border-accent">Salvar</button></form>
          </li>))}
      </ul>
    </>
  );
}
