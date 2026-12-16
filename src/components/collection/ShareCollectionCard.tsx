"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Shirt = {
  id: string;
  title: string;
  year: number | null;
  season: string | null;
  main_image_url: string;
};

type Props = {
  username: string;
  total: number;
  shirts: Shirt[];
};

const WIDTH = 1080;
const HEIGHT = 1350;

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function loadShirtImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível carregar uma das camisas para o card."));
    image.src = src.startsWith("/")
      ? src
      : `/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`;
  });
}

function drawContainedImage(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  ctx.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

function drawCard(username: string, total: number, shirts: Shirt[], images: HTMLImageElement[]) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu preparar a imagem.");

  const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  background.addColorStop(0, "#03120d");
  background.addColorStop(1, "#064e3b");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  roundedRect(ctx, 64, 64, 72, 72, 18);
  ctx.fillStyle = "#10b981";
  ctx.fill();
  ctx.fillStyle = "#03120d";
  ctx.font = "800 34px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MV", 100, 111);

  ctx.textAlign = "left";
  ctx.fillStyle = "#f5f7fa";
  ctx.font = "800 27px Arial, sans-serif";
  ctx.fillText("MANTO VERDE", 158, 95);
  ctx.fillStyle = "#9bb8ac";
  ctx.font = "500 18px Arial, sans-serif";
  ctx.fillText("O MUSEU DIGITAL DAS CAMISAS DO PALMEIRAS", 158, 125);

  ctx.fillStyle = "#6ee7b7";
  ctx.font = "700 23px Arial, sans-serif";
  ctx.fillText("MINHA COLEÇÃO ALVIVERDE", 64, 210);
  ctx.fillStyle = "#f5f7fa";
  ctx.font = "800 65px Arial, sans-serif";
  ctx.fillText(`@${username}`, 64, 290, WIDTH - 128);
  ctx.fillStyle = "#c5d8d0";
  ctx.font = "500 27px Arial, sans-serif";
  ctx.fillText(`${total} ${total === 1 ? "manto" : "mantos"} na coleção`, 64, 340);

  const columns = shirts.length === 1 ? 1 : 2;
  const margin = 64;
  const gap = 28;
  const tileWidth = (WIDTH - margin * 2 - gap) / 2;
  const tileHeight = 365;
  const startY = 390;

  shirts.forEach((shirt, index) => {
    const row = Math.floor(index / columns);
    const column = index % columns;
    const x = columns === 1 ? (WIDTH - tileWidth) / 2 : margin + column * (tileWidth + gap);
    const y = startY + row * (tileHeight + gap);

    roundedRect(ctx, x, y, tileWidth, tileHeight, 22);
    ctx.fillStyle = "#0b2e24";
    ctx.fill();
    ctx.strokeStyle = "rgba(110, 231, 183, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
    drawContainedImage(ctx, images[index], x + 24, y + 18, tileWidth - 48, 260);

    ctx.fillStyle = "#f5f7fa";
    ctx.font = "700 23px Arial, sans-serif";
    ctx.fillText(shirt.title, x + 24, y + 310, tileWidth - 48);
    ctx.fillStyle = "#9bb8ac";
    ctx.font = "500 18px Arial, sans-serif";
    const details = [shirt.year?.toString(), shirt.season].filter(Boolean).join(" · ");
    if (details) ctx.fillText(details, x + 24, y + 340, tileWidth - 48);
  });

  const profileUrl = `${window.location.origin}/colecionadores/${encodeURIComponent(username)}`;
  ctx.fillStyle = "#6ee7b7";
  ctx.font = "700 19px Arial, sans-serif";
  ctx.fillText("VEJA A COLEÇÃO COMPLETA", 64, 1250);
  ctx.fillStyle = "#f5f7fa";
  ctx.font = "500 18px Arial, sans-serif";
  ctx.fillText(profileUrl, 64, 1285, WIDTH - 128);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Não foi possível gerar a imagem. Tente novamente."));
    }, "image/png");
  });
}

function downloadImage(blob: Blob, username: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `colecao-${username}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function ShareCollectionCard({ username, total, shirts }: Props) {
  const [selectedShirtIds, setSelectedShirtIds] = useState(() => shirts.slice(0, 4).map((shirt) => shirt.id));
  const [selectionOpen, setSelectionOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const selectedShirts = shirts.filter((shirt) => selectedShirtIds.includes(shirt.id));
  const requiredSelection = Math.min(shirts.length, 4);

  function toggleShirt(id: string) {
    setSelectedShirtIds((current) => current.includes(id)
      ? current.filter((shirtId) => shirtId !== id)
      : current.length < 4 ? [...current, id] : current);
  }

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function generateCard() {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      if (selectedShirts.length !== requiredSelection || selectedShirts.length === 0) {
        setError(`Selecione ${requiredSelection} camisa(s) para gerar o card.`);
        return;
      }
      const images = await Promise.all(selectedShirts.map((shirt) => loadShirtImage(shirt.main_image_url)));
      const blob = await drawCard(username, total, selectedShirts, images);
      setImageBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
      setSelectionOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível gerar o card.");
    } finally {
      setBusy(false);
    }
  }

  async function shareCard() {
    if (!imageBlob) return;
    setError(null);
    setStatus(null);
    try {
      const file = new File([imageBlob], `colecao-${username}.png`, { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        const profileUrl = `${window.location.origin}/colecionadores/${encodeURIComponent(username)}`;
        await navigator.share({ files: [file], title: `Coleção de @${username}`, text: profileUrl });
      } else {
        downloadImage(imageBlob, username);
        setStatus("Imagem baixada. Agora você pode compartilhá-la nas suas redes.");
      }
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError(cause instanceof Error ? cause.message : "Não foi possível compartilhar a imagem.");
    }
  }

  async function copyLink() {
    try {
      const profileUrl = `${window.location.origin}/colecionadores/${encodeURIComponent(username)}`;
      await navigator.clipboard.writeText(profileUrl);
      setStatus("Link da coleção copiado.");
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível copiar o link.");
      setStatus(null);
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-accent/20 bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Compartilhe sua coleção</h2>
          <p className="mt-1 text-sm text-muted">Gere um card com alguns mantos e o link do seu perfil público.</p>
        </div>
        {!previewUrl && shirts.length > 4 && (
          <button type="button" onClick={() => setSelectionOpen((open) => !open)}
            aria-expanded={selectionOpen} aria-controls="share-shirt-selection"
            className="rounded-md border border-white/20 px-5 py-3 font-semibold transition hover:border-accent hover:text-accent">
            {selectionOpen ? "Fechar seleção" : "Escolher as 4 camisas"}
          </button>
        )}
        {!previewUrl && shirts.length > 0 && (
          <button type="button" onClick={generateCard} disabled={busy || selectedShirts.length !== requiredSelection}
            className="rounded-md bg-brand px-5 py-3 font-semibold text-void transition hover:bg-brand-soft disabled:cursor-wait disabled:opacity-60">
            {busy ? "Preparando card..." : shirts.length > 4 ? `Gerar card (${selectedShirts.length}/4)` : "Compartilhar coleção"}
          </button>
        )}
      </div>
      {!previewUrl && selectionOpen && shirts.length > 4 && (
        <fieldset id="share-shirt-selection" className="mt-5 rounded-lg border border-white/10 p-4">
          <legend className="px-2 font-semibold">Escolha quatro camisas</legend>
          <p className="mb-3 text-sm text-muted">{selectedShirts.length} de 4 selecionadas.</p>
          <div className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
            {shirts.map((shirt) => {
              const checked = selectedShirtIds.includes(shirt.id);
              return (
                <label key={shirt.id} className={`flex cursor-pointer items-center gap-3 rounded-md border p-2 transition ${
                  checked ? "border-accent/60 bg-accent/10" : "border-white/10 hover:border-white/30"
                }`}>
                  <input type="checkbox" checked={checked} disabled={!checked && selectedShirtIds.length >= 4}
                    onChange={() => toggleShirt(shirt.id)} className="accent-brand" />
                  <Image src={shirt.main_image_url} alt="" width={56} height={64} className="h-16 w-14 shrink-0 rounded bg-void object-contain p-1" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{shirt.title}</span>
                    <span className="block truncate text-xs text-muted">{[shirt.year?.toString(), shirt.season].filter(Boolean).join(" · ")}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      {previewUrl && (
        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,360px)_1fr] md:items-start">
          <Image src={previewUrl} alt={`Card da coleção de @${username}`} width={540} height={675} unoptimized className="h-auto w-full rounded-lg border border-white/10" />
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={shareCard} className="rounded-md bg-brand px-5 py-3 font-semibold text-void transition hover:bg-brand-soft">
              Compartilhar imagem
            </button>
            <button type="button" onClick={copyLink} className="rounded-md border border-white/20 px-5 py-3 font-semibold transition hover:border-accent hover:text-accent">
              Copiar link da coleção
            </button>
            <button type="button" onClick={() => imageBlob && downloadImage(imageBlob, username)} className="rounded-md border border-white/20 px-5 py-3 font-semibold transition hover:border-accent hover:text-accent">
              Baixar imagem
            </button>
            <button type="button" onClick={() => { setPreviewUrl(null); setImageBlob(null); setStatus(null); setError(null); }} className="rounded-md px-5 py-3 text-sm text-muted transition hover:text-ink">
              Fechar prévia
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
      {status && <p role="status" className="mt-4 text-sm text-brand-soft">{status}</p>}
    </section>
  );
}
