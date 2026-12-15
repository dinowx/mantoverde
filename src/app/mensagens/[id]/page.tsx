import { notFound, redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase/auth";
import { sendMessage } from "@/features/marketplace/actions";
export const metadata = { title: "Conversa" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar");
  const { data: c } = await sb.from("conversations")
    .select("id,buyer_id,seller_id,listings(title)")
    .eq("id", id)
    .maybeSingle();
  if (!c) notFound(); // RLS: só os dois participantes enxergam
  const conversation = c as unknown as { id: string; buyer_id: string; seller_id: string; listings: { title: string } | null };
  let title = conversation.listings?.title ?? "Conversa";
  if (!conversation.listings) {
    const memberId = conversation.buyer_id === user.id ? conversation.seller_id : conversation.buyer_id;
    const { data: member } = await sb.from("profiles").select("username").eq("id", memberId).maybeSingle();
    if (member) title = `Conversa com @${member.username}`;
  }
  const { data: msgs } = await sb.from("messages").select("id,sender_id,body,created_at").eq("conversation_id", id).order("created_at");
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      <p className="mt-1 text-xs text-muted">Nunca compartilhe senhas ou dados bancários. Atualize a página para ver novas mensagens.</p>
      <ul className="mt-6 space-y-2">
        {(msgs ?? []).map((m) => (
          <li key={m.id} className={`max-w-[80%] rounded-lg p-3 text-sm ${m.sender_id === user.id ? "ml-auto bg-brand/25" : "bg-surface"}`}>{m.body}</li>
        ))}
      </ul>
      <form action={sendMessage} className="mt-6 flex gap-2">
        <input type="hidden" name="id" value={id} />
        <label className="sr-only" htmlFor="body">Mensagem</label>
        <input id="body" name="body" required maxLength={2000} autoComplete="off" className="w-full rounded-md border border-white/15 bg-surface px-3 py-2" />
        <button className="rounded-md bg-brand px-5 font-semibold text-void">Enviar</button>
      </form>
    </div>
  );
}
