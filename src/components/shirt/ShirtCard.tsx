"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ShirtActions } from "./ShirtActions";

export type ShirtCardData = {
  slug: string; title: string; season: string; image: string;
  shirtId: string; manufacturer?: string; titles?: string[]; avg?: number | null; votes?: number;
  likes?: number; dislikes?: number; reaction?: 1 | -1 | null; demo?: boolean; isRare?: boolean; isUnlocked?: boolean;
};

export function ShirtCard({ s }: { s: ShirtCardData }) {
  if (s.isRare && !s.isUnlocked) {
    return (
      <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="overflow-hidden rounded-xl border border-brand/30 bg-surface hover:border-accent/60">
        <Link href={`/camisa/${s.slug}`} className="flex aspect-[4/5] flex-col items-center justify-center gap-4 bg-gradient-to-b from-surface-2 to-void p-5 text-center focus-visible:outline-2 focus-visible:outline-accent">
          <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full border border-brand/40 bg-brand/10 text-3xl text-brand-soft">?</span>
          <span className="font-display text-2xl font-bold">Camisa oculta</span>
          <span className="text-sm text-muted">Responda ao quiz para descobrir</span>
          <span className="rounded-md bg-brand px-4 py-2 font-semibold text-void">Liberar Camisa Rara</span>
        </Link>
      </motion.article>
    );
  }

  return (
    <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group overflow-hidden rounded-xl border border-white/10 bg-surface hover:border-accent/60">
      <Link href={`/camisa/${s.slug}`} className="block focus-visible:outline-2 focus-visible:outline-accent">
        <div className="stage-bg relative aspect-[4/5]">
          <Image src={s.image} alt={s.title} fill sizes="(max-width:768px) 50vw, 25vw" className="object-contain p-4 transition group-hover:scale-105" />
          {s.demo && <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] uppercase text-accent">Demo fictício</span>}
          {s.isRare && <span className="absolute right-2 top-2 rounded bg-brand px-2 py-1 text-[10px] font-bold uppercase text-void">Rara · quiz</span>}
          {!!s.titles?.length && <span className="absolute bottom-2 left-2 rounded-md border border-accent/40 bg-void/85 px-2 py-1 text-[10px] font-bold text-accent">🏆 {s.titles.length} título{s.titles.length === 1 ? "" : "s"}</span>}
        </div>
        <div className="p-4">
          <p className="text-xs text-muted">{s.season}{s.manufacturer ? ` · ${s.manufacturer}` : ""}</p>
          <h3 className="font-display text-xl font-bold">{s.title}</h3>
          <p className="mt-1 text-sm text-brand-soft">{s.avg != null ? `★ ${s.avg.toFixed(1)} (${s.votes ?? 0})` : "Sem avaliações"}</p>
        </div>
      </Link>
      <div className="border-t border-white/10 p-3">
        <ShirtActions shirtId={s.shirtId} slug={s.slug} title={s.title} likes={s.likes ?? 0} dislikes={s.dislikes ?? 0}
          initialReaction={s.reaction ?? null} demo={s.demo} />
      </div>
    </motion.article>
  );
}
