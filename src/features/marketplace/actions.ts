"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseAuth } from "@/lib/supabase/auth";

async function me() {
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar?erro=Entre para continuar.");
  return { sb, user };
}
const enc = encodeURIComponent;

const listingSchema = z.object({
  title: z.string().trim().min(5).max(120), season: z.string().trim().max(40).optional(),
  size: z.enum(["PP", "P", "M", "G", "GG", "XG"]),
  condition: z.enum(["Novo com etiqueta", "Excelente", "Bom", "Regular", "Desgastado"]),
  price: z.coerce.number().min(0).max(100000).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional(), approx_location: z.string().trim().max(80).optional(),
  authenticity: z.enum(["original", "replica", "unofficial"]), type: z.enum(["sale", "trade"]),
});
const OK_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function parse(fd: FormData, back: string) {
  const p = listingSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect(`${back}?erro=${enc("Verifique os campos: " + p.error.issues[0].path.join("."))}`);
  return { ...p.data, price: p.data.price === "" || p.data.price == null ? null : Number(p.data.price) };
}

export async function createListing(fd: FormData) {
  const { sb, user } = await me();
  const data = parse(fd, "/marketplace/novo");
  const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length < 1 || files.length > 5) redirect(`/marketplace/novo?erro=${enc("Envie de 1 a 5 fotos reais.")}`);
  for (const f of files) if (!OK_TYPES[f.type] || f.size > 5 * 1024 * 1024) redirect(`/marketplace/novo?erro=${enc("Fotos: JPG, PNG ou WebP até 5 MB.")}`);
  const { data: l, error } = await sb.from("listings").insert({ ...data, seller_id: user.id, status: "pending" }).select("id").single();
  if (error || !l) redirect(`/marketplace/novo?erro=${enc(error?.message.includes("rate_limit") ? "Limite diário de anúncios atingido. Tente amanhã." : "Não foi possível criar o anúncio.")}`);
  for (const [i, f] of files.entries()) {
    const path = `${user.id}/${l.id}/${crypto.randomUUID()}.${OK_TYPES[f.type]}`;
    const up = await sb.storage.from("listings").upload(path, f, { contentType: f.type });
    if (!up.error) await sb.from("listing_images").insert({ listing_id: l.id, url: sb.storage.from("listings").getPublicUrl(path).data.publicUrl, sort_order: i });
  }
  redirect(`/marketplace/${l.id}?ok=${enc("Anúncio enviado para aprovação da moderação.")}`);
}

export async function updateListing(fd: FormData) {
  const { sb, user } = await me();
  const id = z.string().uuid().parse(fd.get("id"));
  const data = parse(fd, `/marketplace/${id}/editar`);
  // edição volta o anúncio para moderação
  await sb.from("listings").update({ ...data, status: "pending" }).eq("id", id).eq("seller_id", user.id);
  redirect(`/marketplace/${id}?ok=${enc("Anúncio atualizado e reenviado para aprovação.")}`);
}

export async function deleteListing(fd: FormData) {
  const { sb, user } = await me();
  await sb.from("listings").delete().eq("id", z.string().uuid().parse(fd.get("id"))).eq("seller_id", user.id);
  redirect("/marketplace");
}

export async function toggleFavorite(fd: FormData) {
  const { sb, user } = await me();
  const id = z.string().uuid().parse(fd.get("id"));
  const { data } = await sb.from("listing_favorites").select("listing_id").eq("listing_id", id).eq("user_id", user.id).maybeSingle();
  if (data) await sb.from("listing_favorites").delete().eq("listing_id", id).eq("user_id", user.id);
  else await sb.from("listing_favorites").insert({ listing_id: id, user_id: user.id });
  revalidatePath(`/marketplace/${id}`);
}

export async function reportListing(fd: FormData) {
  const { sb, user } = await me();
  const p = z.object({ id: z.string().uuid(), reason: z.string().trim().min(5).max(500) }).safeParse(Object.fromEntries(fd));
  if (!p.success) redirect("/marketplace");
  await sb.from("reports").insert({ reporter_id: user.id, target_type: "listing", target_id: p.data.id, reason: p.data.reason });
  redirect(`/marketplace/${p.data.id}?ok=${enc("Denúncia enviada. Obrigado.")}`);
}

export async function startConversation(fd: FormData) {
  const { sb, user } = await me();
  const id = z.string().uuid().parse(fd.get("id"));
  const { data: l } = await sb.from("listings").select("seller_id").eq("id", id).single();
  if (!l || l.seller_id === user.id) redirect(`/marketplace/${id}`);
  const { data: ex } = await sb.from("conversations").select("id").eq("listing_id", id).eq("buyer_id", user.id).maybeSingle();
  let cid = ex?.id;
  if (!cid) {
    const { data: c } = await sb.from("conversations").insert({ listing_id: id, buyer_id: user.id, seller_id: l!.seller_id }).select("id").single();
    cid = c?.id;
  }
  redirect(cid ? `/mensagens/${cid}` : `/marketplace/${id}`);
}

export async function startMemberConversation(fd: FormData) {
  const { sb, user } = await me();
  const profileId = z.string().uuid().parse(fd.get("profileId"));
  const username = z.string().min(1).parse(fd.get("username"));
  if (profileId === user.id) redirect(`/colecionadores/${username}`);
  const { data: existing } = await sb.from("conversations")
    .select("id")
    .is("listing_id", null)
    .or(`and(buyer_id.eq.${user.id},seller_id.eq.${profileId}),and(buyer_id.eq.${profileId},seller_id.eq.${user.id})`)
    .maybeSingle();
  if (existing) redirect(`/mensagens/${existing.id}`);
  const { data: conversation, error } = await sb.from("conversations")
    .insert({ buyer_id: user.id, seller_id: profileId, listing_id: null })
    .select("id")
    .single();
  if (error || !conversation) redirect(`/colecionadores/${username}?erro=${enc("Não foi possível iniciar a conversa.")}`);
  redirect(`/mensagens/${conversation.id}`);
}

export async function sendMessage(fd: FormData) {
  const { sb, user } = await me();
  const p = z.object({ id: z.string().uuid(), body: z.string().trim().min(1).max(2000) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  await sb.from("messages").insert({ conversation_id: p.data.id, sender_id: user.id, body: p.data.body });
  revalidatePath(`/mensagens/${p.data.id}`);
}
