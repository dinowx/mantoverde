import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase/auth";
export const metadata = { title: "Mensagens" };
export default async function Page() {
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar?erro=Entre para ver suas mensagens.");
  const { data } = await sb.from("conversations").select("id, listings(title)").order("created_at", { ascending: false });
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Mensagens</h1>
      <ul className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {(data ?? []).length === 0 && <li className="p-4 text-muted">Nenhuma conversa ainda.</li>}
        {(data ?? []).map((c) => (
          <li key={c.id}><Link href={`/mensagens/${c.id}`} className="block p-4 hover:bg-white/5">{(c as unknown as { listings: { title: string } | null }).listings?.title ?? "Anúncio removido"}</Link></li>
        ))}
      </ul>
    </div>
  );
}
