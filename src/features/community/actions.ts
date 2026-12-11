"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseAuth } from "@/lib/supabase/auth";

export async function addComment(fd: FormData) {
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar?erro=Entre para comentar.");
  const p = z.object({ shirtId: z.string().uuid(), slug: z.string().min(1), body: z.string().trim().min(1).max(1000) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  await sb.from("comments").insert({ shirt_id: p.data.shirtId, user_id: user.id, body: p.data.body });
  revalidatePath(`/camisa/${p.data.slug}`);
}
export async function deleteComment(fd: FormData) {
  const sb = await supabaseAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/entrar");
  await sb.from("comments").delete().eq("id", z.string().uuid().parse(fd.get("id"))).eq("user_id", user.id);
  revalidatePath(`/camisa/${String(fd.get("slug"))}`);
}
