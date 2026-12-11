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

const statusSchema = z.object({ shirtId: z.string().uuid(), slug: z.string().min(1), status: z.enum(["have", "had", "want", "none"]) });

export async function setCollectionStatus(fd: FormData) {
  const p = statusSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect("/museu");
  const { sb, user } = await me();
  if (p.data.status === "none") {
    await sb.from("shirt_collections").delete().eq("shirt_id", p.data.shirtId).eq("user_id", user.id);
  } else {
    // unique (user_id, shirt_id): uma única linha por camisa; trocar o status atualiza
    await sb.from("shirt_collections").upsert({ user_id: user.id, shirt_id: p.data.shirtId, status: p.data.status }, { onConflict: "user_id,shirt_id" });
  }
  await sb.rpc("award_achievements");
  revalidatePath(`/camisa/${p.data.slug}`);
  revalidatePath("/minha-colecao");
}

const profileSchema = z.object({
  username: z.string().regex(/^[a-z0-9_]{3,24}$/, "Usuário: 3 a 24 caracteres (a-z, 0-9, _)"),
  favorite: z.string().uuid().optional().or(z.literal("")),
});

export async function updateProfile(fd: FormData) {
  const p = profileSchema.safeParse({ username: String(fd.get("username") ?? "").toLowerCase(), favorite: fd.get("favorite") ?? "" });
  if (!p.success) redirect(`/minha-colecao?erro=${encodeURIComponent(p.error.issues[0].message)}`);
  const { sb, user } = await me();
  const { error } = await sb.from("profiles").update({
    username: p.data.username, collection_public: fd.get("public") === "on",
    favorite_shirt_id: p.data.favorite || null,
  }).eq("id", user.id);
  if (error) redirect(`/minha-colecao?erro=${encodeURIComponent(error.code === "23505" ? "Nome de usuário já em uso." : "Não foi possível salvar.")}`);
  revalidatePath("/minha-colecao");
  redirect("/minha-colecao?ok=Perfil salvo.");
}
