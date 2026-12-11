"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

export type ShirtCardData = {
  slug: string; title: string; season: string; image: string;
  manufacturer?: string; avg?: number | null; votes?: number; demo?: boolean;
};

export function ShirtCard({ s }: { s: ShirtCardData }) {
  return (
    <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group overflow-hidden rounded-xl border border-white/10 bg-surface hover:border-accent/60">
      <Link href={`/camisa/${s.slug}`} className="block focus-visible:outline-2 focus-visible:outline-accent">
        <div className="stage-bg relative aspect-[4/5]">
          <Image src={s.image} alt={s.title} fill sizes="(max-width:768px) 50vw, 25vw" className="object-contain p-4 transition group-hover:scale-105" />
          {s.demo && <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] uppercase text-accent">Demo fictício</span>}
        </div>
        <div className="p-4">
          <p className="text-xs text-muted">{s.season}{s.manufacturer ? ` · ${s.manufacturer}` : ""}</p>
          <h3 className="font-display text-xl font-bold">{s.title}</h3>
          <p className="mt-1 text-sm text-brand-soft">{s.avg != null ? `★ ${s.avg.toFixed(1)} (${s.votes ?? 0})` : "Sem avaliações"}</p>
        </div>
      </Link>
    </motion.article>
  );
}
