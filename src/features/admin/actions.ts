"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/permissions";
import { parseCsv } from "@/lib/csv";
import { getYouTubeVideoId } from "@/lib/youtube";
import { readRareQuizForm } from "@/lib/rare-shirts";

const enc = encodeURIComponent;
const uuid = z.string().uuid();
const OK: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const shirtSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{3,80}$/, "slug: a-z, 0-9 e hífen"), title: z.string().trim().min(3).max(150),
  year: z.coerce.number().int().min(1900).max(2100).optional().or(z.literal("")),
  season: z.string().trim().max(40).optional(), manufacturer: z.string().trim().max(80).optional(),
  sponsor: z.string().trim().max(80).optional(), category: z.enum(["home", "away", "third"]),
  description: z.string().trim().max(5000).optional(), trivia: z.string().trim().max(3000).optional(),
  related_titles: z.string().trim().max(3000).optional(),
  video_url: z.string().trim().max(2048).optional(), is_rare: z.enum(["on"]).optional(),
}).superRefine(({ video_url }, ctx) => {
  if (video_url && !getYouTubeVideoId(video_url)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["video_url"], message: "Informe uma URL válida do YouTube." });
  }
});
const nul = (v?: string) => (v && v.length ? v : null);
const parseTitles = (value?: string) => {
  const titles = (value ?? "").split(/\r?\n|[;|]/).map((title) => title.trim()).filter(Boolean);
  return [...new Set(titles)].slice(0, 30);
};

function getShirtStoragePath(url: string) {
  try {
    const imageUrl = new URL(url);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || imageUrl.origin !== new URL(supabaseUrl).origin) return null;
    const prefix = "/storage/v1/object/public/shirts/";
    if (!imageUrl.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(imageUrl.pathname.slice(prefix.length));
    return /^[a-z0-9-]{3,80}\/[0-9a-f-]{36}\.(?:jpg|png|webp)$/i.test(path) ? path : null;
  } catch {
    return null;
  }
}

export async function saveShirt(fd: FormData) {
  const { sb } = await requireRole(["admin"]);
  const id = String(fd.get("id") ?? "");
  const back = `/admin/camisas/${id || "nova"}`;
  const p = shirtSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect(`${back}?erro=${enc(p.error.issues[0].message)}`);
  const d = p.data;
  const isRare = fd.get("is_rare") === "on";
  const quiz = readRareQuizForm(fd);
  if (isRare && !quiz.success) {
    redirect(`${back}?erro=${enc(`Quiz inválido: ${quiz.error.issues[0].message}`)}`);
  }
  const row: Record<string, unknown> = {
    slug: d.slug, title: d.title, year: d.year === "" || d.year == null ? null : Number(d.year), season: nul(d.season),
    manufacturer: nul(d.manufacturer), sponsor: nul(d.sponsor), category: d.category, description: nul(d.description), trivia: nul(d.trivia), video_url: nul(d.video_url),
    related_titles: parseTitles(d.related_titles),
    is_published: fd.get("published") === "on", is_featured: fd.get("featured") === "on", is_rare: isRare,
  };
  const up = async (f: File) => {
    if (!OK[f.type] || f.size > 8 * 1024 * 1024) redirect(`${back}?erro=${enc("Imagens: JPG, PNG ou WebP até 8 MB.")}`);
    const path = `${d.slug}/${crypto.randomUUID()}.${OK[f.type]}`;
    const r = await sb.storage.from("shirts").upload(path, f, { contentType: f.type });
    if (r.error) redirect(`${back}?erro=${enc("Falha no upload: " + r.error.message)}`);
    return sb.storage.from("shirts").getPublicUrl(path).data.publicUrl;
  };
  const main = fd.get("main");
  if (main instanceof File && main.size > 0) row.main_image_url = await up(main);
  else if (!id) redirect(`${back}?erro=${enc("Envie a ilustração principal.")}`);
  const q = id ? sb.from("shirts").update(row).eq("id", uuid.parse(id)).select("id").single() : sb.from("shirts").insert(row).select("id").single();
  const { data, error } = await q;
  if (error || !data) redirect(`${back}?erro=${enc(error?.code === "23505" ? "Slug já existe." : "Erro ao salvar.")}`);
  const { error: quizError } = await sb.rpc("save_shirt_quiz", {
    p_shirt_id: data.id,
    p_questions: isRare ? quiz.data : null,
  });
  if (quizError) redirect(`${back}?erro=${enc(`Camisa salva, mas não foi possível salvar o quiz: ${quizError.message}`)}`);
  const galleryFiles = fd.getAll("gallery").filter((file): file is File => file instanceof File && file.size > 0);
  if (galleryFiles.length > 0) {
    const { data: lastImage, error: orderError } = await sb.from("shirt_images").select("sort_order")
      .eq("shirt_id", data.id).order("sort_order", { ascending: false }).limit(1).maybeSingle();
    if (orderError) redirect(`${back}?erro=${enc(`Camisa salva, mas não foi possível ordenar a galeria: ${orderError.message}`)}`);
    const firstOrder = Number(lastImage?.sort_order ?? -1) + 1;
    for (const [index, image] of galleryFiles.entries()) {
      const { error: galleryError } = await sb.from("shirt_images").insert({
        shirt_id: data.id,
        url: await up(image),
        sort_order: firstOrder + index,
      });
      if (galleryError) redirect(`${back}?erro=${enc(`Camisa salva, mas uma imagem da galeria falhou: ${galleryError.message}`)}`);
    }
  }
  revalidatePath(`/camisa/${d.slug}`); revalidatePath("/museu"); revalidatePath("/");
  redirect(`/admin/camisas?ok=${enc("Camisa salva.")}`);
}

export async function deleteShirtGalleryImage(fd: FormData) {
  const { sb } = await requireRole(["admin"]);
  const parsed = z.object({ shirtId: uuid, imageId: uuid }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect(`/admin/camisas?erro=${enc("Imagem inválida.")}`);
  const { shirtId, imageId } = parsed.data;
  const back = `/admin/camisas/${shirtId}`;

  const [{ data: shirt, error: shirtError }, { data: image, error: imageError }] = await Promise.all([
    sb.from("shirts").select("slug").eq("id", shirtId).maybeSingle(),
    sb.from("shirt_images").select("id,url").eq("id", imageId).eq("shirt_id", shirtId).maybeSingle(),
  ]);
  if (shirtError) redirect(`${back}?erro=${enc(`Não foi possível localizar a camisa: ${shirtError.message}`)}`);
  if (!shirt) redirect(`/admin/camisas?erro=${enc("Camisa não encontrada.")}`);
  if (imageError) redirect(`${back}?erro=${enc(`Não foi possível carregar a imagem: ${imageError.message}`)}`);
  if (!image) redirect(`${back}?erro=${enc("Imagem da galeria não encontrada.")}`);

  const storagePath = getShirtStoragePath(image.url);
  if (!storagePath) redirect(`${back}?erro=${enc("Não foi possível identificar o arquivo desta imagem no bucket de camisas.")}`);
  const { error: storageError } = await sb.storage.from("shirts").remove([storagePath]);
  if (storageError) redirect(`${back}?erro=${enc(`Não foi possível apagar o arquivo: ${storageError.message}`)}`);

  const { error: deleteError } = await sb.from("shirt_images").delete().eq("id", imageId).eq("shirt_id", shirtId);
  if (deleteError) redirect(`${back}?erro=${enc(`Arquivo apagado, mas não foi possível remover o registro da galeria: ${deleteError.message}`)}`);

  revalidatePath(`/camisa/${shirt.slug}`);
  revalidatePath(back);
  redirect(`${back}?ok=${enc("Imagem removida da galeria.")}`);
}

export async function setShirtFlags(fd: FormData) {
  const { sb } = await requireRole(["admin"]);
  const field = z.enum(["is_published", "is_featured"]).parse(fd.get("field"));
  await sb.from("shirts").update({ [field]: fd.get("value") === "true" }).eq("id", uuid.parse(fd.get("id")));
  revalidatePath("/admin/camisas"); revalidatePath("/museu"); revalidatePath("/");
}

export async function importCsv(fd: FormData) {
  const { sb } = await requireRole(["admin"]);
  const f = fd.get("csv");
  if (!(f instanceof File) || f.size === 0 || f.size > 2 * 1024 * 1024) redirect(`/admin/importar?erro=${enc("Envie um CSV de até 2 MB.")}`);
  const rows = parseCsv(await (f as File).text());
  const ok: Record<string, unknown>[] = []; const errs: string[] = [];
  rows.forEach((r, i) => {
    const p = shirtSchema.safeParse({ ...r, category: r.category || "home" });
    if (!p.success) return errs.push(`linha ${i + 2}: ${p.error.issues[0].message}`);
    const d = p.data;
    ok.push({ slug: d.slug, title: d.title, year: d.year === "" || d.year == null ? null : Number(d.year), season: nul(d.season),
      manufacturer: nul(d.manufacturer), sponsor: nul(d.sponsor), category: d.category, description: nul(d.description), trivia: nul(d.trivia), video_url: nul(d.video_url),
      related_titles: parseTitles(r.related_titles),
      main_image_url: r.image_url || "/demo/placeholder-shirt.svg", is_published: false });
  });
  if (ok.length) { const { error } = await sb.from("shirts").upsert(ok, { onConflict: "slug" }); if (error) redirect(`/admin/importar?erro=${enc(error.message)}`); }
  redirect(`/admin/importar?ok=${enc(`${ok.length} camisa(s) importada(s) como rascunho.`)}${errs.length ? `&erro=${enc(errs.slice(0, 5).join(" | "))}` : ""}`);
}

export async function setListingStatus(fd: FormData) {
  const { sb } = await requireRole(["admin", "moderator"]);
  await sb.from("listings").update({ status: z.enum(["active", "rejected", "removed", "pending"]).parse(fd.get("status")) }).eq("id", uuid.parse(fd.get("id")));
  revalidatePath("/admin/anuncios"); revalidatePath("/marketplace");
}
export async function setReportStatus(fd: FormData) {
  const { sb } = await requireRole(["admin", "moderator"]);
  await sb.from("reports").update({ status: z.enum(["reviewing", "resolved", "dismissed"]).parse(fd.get("status")) }).eq("id", uuid.parse(fd.get("id")));
  revalidatePath("/admin/denuncias");
}
export async function setUserRole(fd: FormData) {
  const { sb, user } = await requireRole(["admin"]);
  const id = uuid.parse(fd.get("id"));
  if (id === user.id) redirect(`/admin/usuarios?erro=${enc("Você não pode alterar o próprio papel.")}`);
  await sb.from("profiles").update({ role: z.enum(["admin", "moderator", "seller", "user"]).parse(fd.get("role")) }).eq("id", id);
  revalidatePath("/admin/usuarios");
}

export async function saveEvent(fd: FormData) {
  const { sb } = await requireRole(["admin"]);
  const p = z.object({ era_id: z.coerce.number().int(), year: z.coerce.number().int().min(1900).max(2100), title: z.string().trim().min(3).max(200),
    body: z.string().trim().max(5000).optional(), source_url: z.string().url().optional().or(z.literal("")) }).safeParse(Object.fromEntries(fd));
  if (!p.success) redirect(`/admin/historia?erro=${enc(p.error.issues[0].message)}`);
  const pub = fd.get("published") === "on";
  if (pub && !p.data.source_url) redirect(`/admin/historia?erro=${enc("Para publicar, informe a fonte (URL) do fato.")}`);
  await sb.from("historical_events").insert({ ...p.data, source_url: nul(p.data.source_url), body: nul(p.data.body), is_published: pub });
  revalidatePath("/historia"); redirect("/admin/historia");
}
export async function deleteEvent(fd: FormData) {
  const { sb } = await requireRole(["admin"]);
  await sb.from("historical_events").delete().eq("id", uuid.parse(fd.get("id")));
  revalidatePath("/historia"); revalidatePath("/admin/historia");
}
export async function setCommentHidden(fd: FormData) {
  const { sb } = await requireRole(["admin", "moderator"]);
  const id = uuid.parse(fd.get("id"));
  if (fd.get("delete")) await sb.from("comments").delete().eq("id", id);
  else await sb.from("comments").update({ is_hidden: fd.get("hide") === "true" }).eq("id", id);
  revalidatePath("/admin/comentarios");
}
