"use client";
import { useState } from "react";

const PROMPT = "Use a primeira imagem como foto da pessoa e a segunda como referência da camisa. Troque somente a camisa que a pessoa está vestindo pela camisa da imagem de referência. Preserve o rosto, corpo, pose, mãos, cenário e iluminação da primeira foto. Mantenha as cores, o escudo e os patrocinadores da camisa o mais fiéis possível à referência. Não altere nenhum outro elemento.";

export function TryOnGuide({ imageUrl, slug }: { imageUrl: string; slug: string }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [downloadState, setDownloadState] = useState<"idle" | "loading" | "downloaded" | "error">("idle");
  const [downloadError, setDownloadError] = useState("");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(PROMPT);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  async function downloadPng() {
    setDownloadState("loading");
    setDownloadError("");
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error(`O servidor respondeu com status ${response.status}.`);
      const source = await response.blob();
      if (!source.type.startsWith("image/")) throw new Error("O arquivo recebido não é uma imagem.");

      const bitmap = await createImageBitmap(source);
      let png: Blob;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("O navegador não conseguiu preparar a conversão.");
        context.drawImage(bitmap, 0, 0);
        png = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((result) => {
            if (result) resolve(result);
            else reject(new Error("O navegador não conseguiu gerar o PNG."));
          }, "image/png");
        });
      } finally {
        bitmap.close();
      }

      const objectUrl = URL.createObjectURL(png);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `camisa-palmeiras-${slug}.png`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setDownloadState("downloaded");
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Erro desconhecido.");
      setDownloadState("error");
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-accent/20 bg-surface p-5 md:p-6">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-soft">Experimente com IA</p>
      <h2 className="mt-2 font-display text-2xl font-bold">Veja como ficaria vestindo esta camisa</h2>
      <ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-muted">
        <li>Baixe a imagem da camisa em PNG usando o botão abaixo.</li>
        <li>Na IA de sua preferência, envie primeiro uma foto sua e depois a imagem da camisa.</li>
        <li>Use o prompt abaixo para pedir a edição.</li>
      </ol>
      <button type="button" onClick={downloadPng} disabled={downloadState === "loading"}
        className="mt-4 rounded-md bg-brand px-5 py-2 font-semibold text-void hover:bg-brand-soft disabled:cursor-wait disabled:opacity-60">
        {downloadState === "loading" ? "Preparando PNG..." : "Baixar imagem em PNG"}
      </button>
      {downloadState === "downloaded" && <p role="status" className="mt-2 text-sm text-brand-soft">PNG baixado, pronto para enviar à IA.</p>}
      {downloadState === "error" && (
        <p role="alert" className="mt-2 text-sm text-red-300">Não foi possível converter a imagem: {downloadError}</p>
      )}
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
