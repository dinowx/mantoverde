"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseAuth } from "@/lib/supabase/auth";

const schema = z.object({
  shirtId: z.string().uuid(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  reaction: z.union([z.literal(1), z.literal(-1)]),
});

export async function setShirtReaction(input: unknown) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new Error("Não foi possível registrar sua reação.");

  const { shirtId, slug, reaction } = parsed.data;
  const sb = await supabaseAuth();
  const { data: { user }, error: authError } = await sb.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    throw new Error(`Não foi possível verificar seu login: ${authError.message}`);
  }
  if (!user) return { ok: false as const };

  const { data: existing, error: existingError } = await sb.from("shirt_reactions")
    .select("reaction").eq("shirt_id", shirtId).eq("user_id", user.id).maybeSingle();
  if (existingError) throw new Error(`Não foi possível carregar sua reação: ${existingError.message}`);

  const nextReaction = existing?.reaction === reaction ? null : reaction;
  const result = nextReaction === null
    ? await sb.from("shirt_reactions").delete().eq("shirt_id", shirtId).eq("user_id", user.id)
    : await sb.from("shirt_reactions").upsert(
      { shirt_id: shirtId, user_id: user.id, reaction: nextReaction },
      { onConflict: "shirt_id,user_id" },
    );
  if (result.error) throw new Error(`Não foi possível salvar sua reação: ${result.error.message}`);

  const { data: counts, error: countsError } = await sb.from("shirt_reaction_counts")
    .select("likes,dislikes").eq("shirt_id", shirtId).maybeSingle();
  if (countsError) throw new Error(`Não foi possível atualizar as contagens: ${countsError.message}`);

  revalidatePath(`/camisa/${slug}`);
  revalidatePath("/", "layout");
  return {
    ok: true as const,
    reaction: nextReaction,
    likes: Number(counts?.likes ?? 0),
    dislikes: Number(counts?.dislikes ?? 0),
  };
}
