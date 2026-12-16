import Image from "next/image";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/permissions";
import { deleteShirtGalleryImage, saveShirt } from "@/features/admin/actions";
import { rareQuizSchema, type RareQuizQuestion } from "@/lib/rare-shirts";
const f = "mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-2 text-sm";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const { id } = await params;
  const { sb } = await requireRole(["admin"]);
  const isNew = id === "nova";
  const { data: s } = isNew ? { data: null } : await sb.from("shirts").select("*").eq("id", id).maybeSingle();
  if (!isNew && !s) notFound();
  let questions: RareQuizQuestion[] = [];
  let gallery: { id: string; url: string; caption: string | null }[] = [];
  if (s) {
    const [{ data: quiz, error: quizError }, { data: images, error: galleryError }] = await Promise.all([
      sb.from("shirt_quizzes").select("questions").eq("shirt_id", id).maybeSingle(),
      sb.from("shirt_images").select("id,url,caption").eq("shirt_id", id).order("sort_order", { ascending: true }),
    ]);
    if (quizError) throw new Error(`Não foi possível carregar o quiz: ${quizError.message}`);
    if (galleryError) throw new Error(`Não foi possível carregar a galeria: ${galleryError.message}`);
    if (quiz) {
      const parsed = rareQuizSchema.safeParse(quiz.questions);
      if (!parsed.success) throw new Error("O quiz salvo para esta camisa está inválido.");
      questions = parsed.data;
    }
    gallery = images ?? [];
  }
  const { erro, ok } = await searchParams;
  const T = (n: string, l: string, extra = {}) => <label className="block text-sm text-muted">{l}<input name={n} defaultValue={s?.[n] ?? ""} className={f} {...extra} /></label>;
  return (
    <>
    <form action={saveShirt} className="max-w-xl space-y-3">
      <h1 className="font-display text-4xl font-extrabold">{isNew ? "Nova camisa" : "Editar camisa"}</h1>
      {erro && <p role="alert" className="rounded bg-red-500/15 p-3 text-sm text-red-300">{erro}</p>}
      {ok && <p role="status" className="rounded bg-brand/15 p-3 text-sm text-brand-soft">{ok}</p>}
      {!isNew && <input type="hidden" name="id" value={id} />}
      {T("title", "Título", { required: true })}{T("slug", "Slug (URL)", { required: true, placeholder: "ex: titular-2000" })}
      <div className="grid grid-cols-2 gap-3">{T("year", "Ano", { type: "number" })}{T("season", "Temporada")}{T("manufacturer", "Fabricante")}{T("sponsor", "Patrocinador")}</div>
      <label className="block text-sm text-muted">Categoria<select name="category" defaultValue={s?.category ?? "home"} className={f}><option value="home">Titular</option><option value="away">Reserva</option><option value="third">Terceiro</option></select></label>
      <label className="block text-sm text-muted">Descrição histórica (somente fatos verificáveis)<textarea name="description" rows={4} defaultValue={s?.description ?? ""} className={f} /></label>
      <label className="block text-sm text-muted">Curiosidades<textarea name="trivia" rows={3} defaultValue={s?.trivia ?? ""} className={f} /></label>
      <label className="block text-sm text-muted">Títulos conquistados com esta camisa (um por linha)
        <textarea name="related_titles" rows={4} defaultValue={Array.isArray(s?.related_titles) ? s.related_titles.join("\n") : ""} placeholder={"Ex.: Campeonato Brasileiro 2000\nCopa Libertadores 2001"} className={f} />
      </label>
      {T("video_url", "URL do vídeo no YouTube (opcional)", { type: "url", maxLength: 2048, placeholder: "https://youtu.be/..." })}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_rare" defaultChecked={s?.is_rare} />
        Camisa rara: exigir quiz de 5 perguntas para desbloquear os detalhes
      </label>
      <fieldset className="space-y-4 rounded-lg border border-white/10 p-4">
        <legend className="px-2 font-semibold">Quiz de desbloqueio</legend>
        {Array.from({ length: 5 }, (_, question) => {
          const current = questions[question];
          return (
            <section key={question} className="space-y-2 border-b border-white/10 pb-4 last:border-0">
              <h2 className="font-semibold">Pergunta {question + 1}</h2>
              <label className="block text-sm text-muted">Enunciado
                <input name={`quiz_${question}_prompt`} defaultValue={current?.prompt ?? ""} maxLength={300} className={f} />
              </label>
              {Array.from({ length: 3 }, (_, option) => (
                <label key={option} className="block text-sm text-muted">Alternativa {String.fromCharCode(65 + option)}
                  <input name={`quiz_${question}_option_${option}`} defaultValue={current?.options[option] ?? ""} maxLength={160} className={f} />
                </label>
              ))}
              <label className="block text-sm text-muted">Resposta correta
                <select name={`quiz_${question}_correct`} defaultValue={String(current?.correct ?? 0)} className={f}>
                  <option value="0">Alternativa A</option><option value="1">Alternativa B</option><option value="2">Alternativa C</option>
                </select>
              </label>
            </section>
          );
        })}
        <p className="text-xs text-muted">Preencha as cinco perguntas e três alternativas em cada uma para publicar como rara.</p>
      </fieldset>
      <label className="block text-sm text-muted">Ilustração principal {s?.main_image_url && "(envie outra para substituir)"}<input name="main" type="file" accept="image/jpeg,image/png,image/webp" className={f} /></label>
      <label className="block text-sm text-muted">Galeria (várias)<input name="gallery" type="file" multiple accept="image/jpeg,image/png,image/webp" className={f} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={s?.is_published} /> Publicada</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={s?.is_featured} /> Destaque na Home</label>
      <button className="rounded-md bg-brand px-6 py-3 font-semibold text-void">Salvar</button>
    </form>
    {gallery.length > 0 && (
      <section className="mt-6 max-w-xl space-y-3">
        <h2 className="font-display text-2xl font-bold">Imagens atuais da galeria</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {gallery.map((image, index) => (
            <article key={image.id} className="overflow-hidden rounded-lg border border-white/10 bg-surface">
              <Image src={image.url} alt={image.caption || `Imagem ${index + 1} da galeria de ${s?.title}`} width={320} height={240}
                className="h-36 w-full object-contain p-2" />
              <div className="space-y-2 border-t border-white/10 p-3">
                <p className="truncate text-xs text-muted">{image.caption || `Imagem ${index + 1}`}</p>
                <details>
                  <summary className="cursor-pointer text-sm font-semibold text-red-300 hover:text-red-200">Remover imagem</summary>
                  <form action={deleteShirtGalleryImage} className="mt-2 space-y-2">
                    <input type="hidden" name="shirtId" value={id} />
                    <input type="hidden" name="imageId" value={image.id} />
                    <p className="text-xs text-muted">O arquivo será apagado permanentemente do armazenamento.</p>
                    <button className="w-full rounded-md border border-red-400/40 px-3 py-2 text-sm font-semibold text-red-300 hover:bg-red-400/10">
                      Confirmar remoção
                    </button>
                  </form>
                </details>
              </div>
            </article>
          ))}
        </div>
      </section>
    )}
    </>
  );
}
