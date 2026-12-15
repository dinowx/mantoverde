import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase/auth";
export const metadata = { title: "Mensagens" };
export default async function Page() {
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar?erro=Entre para ver suas mensagens.");
  const { data } = await sb.from("conversations")
    .select("id,buyer_id,seller_id,listings(title)")
    .order("created_at", { ascending: false });
  const conversations = (data ?? []) as unknown as { id: string; buyer_id: string; seller_id: string; listings: { title: string } | null }[];
  const profileIds = [...new Set(conversations.flatMap((conversation) =>
    conversation.buyer_id === user.id ? [conversation.seller_id] : [conversation.buyer_id]))];
  const { data: profiles } = profileIds.length
    ? await sb.from("profiles").select("id,username").in("id", profileIds)
    : { data: [] };
  const usernames = new Map((profiles ?? []).map((profile) => [profile.id, profile.username]));
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Mensagens</h1>
      <ul className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-surface">
        {conversations.length === 0 && <li className="p-4 text-muted">Nenhuma conversa ainda.</li>}
        {conversations.map((conversation) => {
          const memberId = conversation.buyer_id === user.id ? conversation.seller_id : conversation.buyer_id;
          const label = conversation.listings?.title ?? (usernames.get(memberId) ? `Conversa com @${usernames.get(memberId)}` : "Conversa");
          return (
          <li key={conversation.id}><Link href={`/mensagens/${conversation.id}`} className="block p-4 hover:bg-white/5">{label}</Link></li>
          );
        })}
      </ul>
    </div>
  );
}
