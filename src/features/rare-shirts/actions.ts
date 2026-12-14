"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hasSupabase } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";

const answersSchema = z.array(z.enum(["0", "1", "2"])).length(5);

export async function submitRareShirtQuiz(fd: FormData) {
  if (!hasSupabase) redirect("/museu");

  const shirtId = z.string().uuid().safeParse(fd.get("shirtId"));
  if (!shirtId.success) redirect("/museu");

  const sb = await supabaseAuth();
  const { data: { user }, error: authError } = await sb.auth.getUser();
  if (authError) throw new Error(`Não foi possível verificar seu login: ${authError.message}`);
  if (!user) redirect("/entrar?erro=Entre%20para%20responder%20ao%20quiz.");

  const { data: shirt, error: shirtError } = await sb.from("shirts")
    .select("slug,is_rare,is_published")
    .eq("id", shirtId.data)
    .maybeSingle();
  if (shirtError) throw new Error(`Não foi possível carregar a camisa: ${shirtError.message}`);
  if (!shirt?.is_rare || !shirt.is_published) redirect("/museu");

  const answers = answersSchema.safeParse(
    Array.from({ length: 5 }, (_, index) => fd.get(`answer_${index}`)),
  );
  if (!answers.success) redirect(`/camisa/${shirt.slug}?quiz=invalido`);

  const { data: correct, error } = await sb.rpc("submit_shirt_quiz", {
    p_shirt_id: shirtId.data,
    p_answers: answers.data.map(Number),
  });
  if (error) throw new Error(`Não foi possível validar o quiz: ${error.message}`);
  if (!correct) redirect(`/camisa/${shirt.slug}?quiz=incorreto`);

  revalidatePath(`/camisa/${shirt.slug}`);
  redirect(`/camisa/${shirt.slug}?quiz=liberada`);
}
