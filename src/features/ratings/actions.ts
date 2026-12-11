"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseAuth } from "@/lib/supabase/auth";

const schema = z.object({ shirtId: z.string().uuid(), slug: z.string().min(1), score: z.coerce.number().min(0).max(10) });

export async function rateShirt(fd: FormData) {
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect("/museu");
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar?erro=Entre para avaliar.");
  // unique (shirt_id,user_id): uma avaliação ativa por usuário; reenviar altera a nota
  await sb.from("shirt_ratings").upsert(
    { shirt_id: p.data.shirtId, user_id: user.id, score: p.data.score, updated_at: new Date().toISOString() },
    { onConflict: "shirt_id,user_id" });
  revalidatePath(`/camisa/${p.data.slug}`);
  revalidatePath("/ranking");
}
