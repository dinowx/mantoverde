"use client";
import { useState } from "react";

const PROMPT = "Use a primeira imagem como foto da pessoa e a segunda como referência da camisa. Troque somente a camisa que a pessoa está vestindo pela camisa da imagem de referência. Preserve o rosto, corpo, pose, mãos, cenário e iluminação da primeira foto. Mantenha as cores, o escudo e os patrocinadores da camisa o mais fiéis possível à referência. Não altere nenhum outro elemento.";

export function TryOnGuide({ imageUrl }: { imageUrl: string }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(PROMPT);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-accent/20 bg-surface p-5 md:p-6">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-soft">Experimente com IA</p>
      <h2 className="mt-2 font-display text-2xl font-bold">Veja como ficaria vestindo esta camisa</h2>
      <ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-muted">
        <li><a href={imageUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">Abra a imagem da camisa para salvar</a>. Na nova aba, use “Salvar imagem”.</li>
        <li>Na IA de sua preferência, envie primeiro uma foto sua e depois a imagem da camisa.</li>
        <li>Use o prompt abaixo para pedir a edição.</li>
      </ol>
      <div className="mt-4 rounded-lg border border-white/10 bg-void/60 p-4">
        <p className="text-sm leading-relaxed">{PROMPT}</p>
        <button type="button" onClick={copyPrompt}
          className="mt-3 rounded-md border border-white/20 px-4 py-2 text-sm font-semibold hover:border-accent focus-visible:outline-2 focus-visible:outline-accent">
          Copiar prompt
        </button>
        {copyState === "copied" && <p role="status" className="mt-2 text-sm text-brand-soft">Prompt copiado.</p>}
        {copyState === "error" && <p role="alert" className="mt-2 text-sm text-red-300">Não foi possível copiar automaticamente. Selecione e copie o texto acima.</p>}
      </div>
      <p className="mt-4 text-xs text-muted">A foto enviada à IA é processada pelo serviço escolhido por você. Resultados podem alterar detalhes como escudo e patrocinadores.</p>
    </section>
  );
}
