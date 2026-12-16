"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { setShirtReaction } from "@/features/ratings/reactions";

type Props = {
  shirtId: string;
  slug: string;
  title: string;
  likes: number;
  dislikes: number;
  initialReaction: 1 | -1 | null;
  demo?: boolean;
};

export function ShirtActions({ shirtId, slug, title, likes: initialLikes, dislikes: initialDislikes, initialReaction, demo = false }: Props) {
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [reaction, setReaction] = useState(initialReaction);
  const [message, setMessage] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [busy, startTransition] = useTransition();

  function react(value: 1 | -1) {
    setMessage(null);
    setNeedsLogin(false);
    startTransition(async () => {
      try {
        const result = await setShirtReaction({ shirtId, slug, reaction: value });
        if (!result.ok) {
          setNeedsLogin(true);
          setMessage("Entre para curtir ou não curtir esta camisa.");
          return;
        }
        setReaction(result.reaction);
        setLikes(result.likes);
        setDislikes(result.dislikes);
        setMessage(result.reaction === null ? "Reação removida." : "Reação registrada.");
      } catch (cause) {
        setMessage(cause instanceof Error ? cause.message : "Não foi possível registrar sua reação.");
      }
    });
  }

  async function share() {
    setMessage(null);
    setNeedsLogin(false);
    const url = `${window.location.origin}/camisa/${encodeURIComponent(slug)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: "Confira esta camisa do Palmeiras:", url });
        setMessage("Camisa compartilhada.");
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Link da camisa copiado.");
      }
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setMessage(cause instanceof Error ? cause.message : "Não foi possível compartilhar esta camisa.");
    }
  }

  const buttonClass = "inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-sm transition hover:border-accent disabled:cursor-wait disabled:opacity-60";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!demo && (
        <>
          <button type="button" onClick={() => react(1)} disabled={busy} aria-pressed={reaction === 1} aria-label={`Curtir, ${likes} curtidas`}
            className={`${buttonClass} ${reaction === 1 ? "border-accent bg-accent/15 text-accent" : "border-white/15"}`}>
            <span aria-hidden="true">👍</span><span>{likes}</span>
          </button>
          <button type="button" onClick={() => react(-1)} disabled={busy} aria-pressed={reaction === -1} aria-label={`Não curtir, ${dislikes} não curtidas`}
            className={`${buttonClass} ${reaction === -1 ? "border-accent bg-accent/15 text-accent" : "border-white/15"}`}>
            <span aria-hidden="true">👎</span><span>{dislikes}</span>
          </button>
        </>
      )}
      <button type="button" onClick={share} className={`${buttonClass} border-white/15`}>
        <span aria-hidden="true">↗</span>Compartilhar
      </button>
      {message && (
        <p role="status" className="w-full text-xs text-muted">
          {message} {needsLogin && <Link href={`/entrar?next=${encodeURIComponent(`/camisa/${slug}`)}`} className="text-accent underline">Entrar</Link>}
        </p>
      )}
    </div>
  );
}
