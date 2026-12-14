import Link from "next/link";
import { submitRareShirtQuiz } from "@/features/rare-shirts/actions";
import type { PublicRareQuizQuestion } from "@/lib/rare-shirts";

export function RareShirtQuiz({
  shirtId,
  slug,
  questions,
  loggedIn,
  result,
}: {
  shirtId: string;
  slug: string;
  questions: PublicRareQuizQuestion[];
  loggedIn: boolean;
  result?: "incorreto" | "invalido";
}) {
  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-brand/30 bg-surface p-6 md:p-10">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-soft">Camisa rara · desbloqueio</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold">Liberar Camisa Rara</h1>
      <p className="mt-3 text-muted">Acerte as cinco perguntas para revelar os detalhes desta camisa.</p>
      {result && (
        <p role="alert" className="mt-5 rounded-md bg-red-500/15 p-3 text-sm text-red-300">
          {result === "incorreto" ? "Ainda não foi dessa vez. Confira as respostas e tente novamente." : "Selecione uma alternativa para cada pergunta."}
        </p>
      )}
      {!loggedIn ? (
        <div className="mt-6 rounded-lg border border-white/10 p-4">
          <p>Entre na sua conta para responder e guardar o desbloqueio.</p>
          <Link href={`/entrar?next=${encodeURIComponent(`/camisa/${slug}`)}`} className="mt-4 inline-block rounded-md bg-brand px-5 py-2 font-semibold text-void">
            Entrar para responder
          </Link>
          <Link href="/cadastrar" className="ml-4 inline-block rounded-md border border-white/20 px-5 py-2 font-semibold hover:border-accent">
            Criar conta
          </Link>
        </div>
      ) : (
        <form action={submitRareShirtQuiz} className="mt-6 space-y-6">
          <input type="hidden" name="shirtId" value={shirtId} />
          {questions.map((question, index) => (
            <fieldset key={index} className="space-y-2 rounded-lg border border-white/10 p-4">
              <legend className="px-2 font-semibold">{index + 1}. {question.prompt}</legend>
              {question.options.map((option, optionIndex) => (
                <label key={optionIndex} className="flex cursor-pointer items-start gap-3 rounded-md p-2 hover:bg-white/5">
                  <input type="radio" name={`answer_${index}`} value={optionIndex} required className="mt-1 accent-brand" />
                  <span>{String.fromCharCode(65 + optionIndex)}) {option}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <button className="w-full rounded-md bg-brand px-5 py-3 font-semibold text-void hover:bg-brand-soft">
            Enviar respostas
          </button>
        </form>
      )}
    </section>
  );
}
