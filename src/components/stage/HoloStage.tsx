"use client";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

type Props = { src: string; alt: string; size?: "md" | "lg" };

const HEX = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='97' viewBox='0 0 56 97'%3E%3Cpath d='M28 0l28 16v32L28 64 0 48V16zM28 64l28 16v17M28 64L0 80v17' fill='none' stroke='%236ee7b7' stroke-width='1'/%3E%3C/svg%3E\")";

// Posições fixas (evita divergência de hidratação)
const PARTICLES: [number, number, number, number, string][] = [
  [12, 30, 5, 0, "#6ee7b7"], [22, 62, 4, 1.2, "#34d399"], [8, 80, 3, 2.1, "#6ee7b7"], [30, 18, 3, 0.6, "#34d399"],
  [88, 26, 5, 0.9, "#34d399"], [78, 58, 4, 1.7, "#6ee7b7"], [92, 76, 3, 0.3, "#34d399"], [70, 14, 3, 2.4, "#6ee7b7"],
  [18, 46, 3, 1.5, "#ffffff"], [84, 44, 3, 2.7, "#ffffff"], [40, 10, 2, 1.1, "#6ee7b7"], [62, 8, 2, 0.4, "#34d399"],
];

/** Palco holográfico reutilizável. Exibe a ilustração original sem alterá-la. */
export function HoloStage({ src, alt, size = "lg" }: Props) {
  const reduce = useReducedMotion();
  const h = size === "lg" ? "h-[440px] md:h-[580px]" : "h-[320px]";
  return (
    <div className={`stage-bg relative isolate flex ${h} w-full items-center justify-center overflow-hidden rounded-2xl border border-accent/20`}>
      {/* painéis hexagonais da sala */}
      <div aria-hidden className="absolute inset-0 opacity-[.14] [mask-image:radial-gradient(70%_70%_at_50%_45%,#000,transparent)]" style={{ backgroundImage: HEX }} />
      <div aria-hidden className="absolute -left-10 top-[12%] h-[70%] w-[24%] border border-accent/30 bg-deep/40 [clip-path:polygon(0_0,85%_8%,100%_30%,100%_75%,70%_100%,0_92%)]" />
      <div aria-hidden className="absolute -right-10 top-[12%] h-[70%] w-[24%] border border-accent/30 bg-deep/40 [clip-path:polygon(15%_8%,100%_0,100%_92%,30%_100%,0_75%,0_30%)]" />
      {/* tiras de neon */}
      <div aria-hidden className="absolute left-[6%] top-3 h-1.5 w-[32%] -rotate-6 rounded-full bg-accent shadow-[0_0_24px_6px_rgba(110,231,183,.7)]" />
      <div aria-hidden className="absolute right-[6%] top-3 h-1.5 w-[32%] rotate-6 rounded-full bg-accent shadow-[0_0_24px_6px_rgba(110,231,183,.7)]" />
      <div aria-hidden className="absolute left-[4%] top-[38%] h-24 w-1 rounded-full bg-brand-soft shadow-[0_0_18px_5px_rgba(52,211,153,.6)]" />
      <div aria-hidden className="absolute right-[4%] top-[38%] h-24 w-1 rounded-full bg-brand-soft shadow-[0_0_18px_5px_rgba(52,211,153,.6)]" />
      {/* partículas */}
      {PARTICLES.map(([x, y, s, d, c], i) => (
        <motion.span key={i} aria-hidden className="absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, background: c, boxShadow: `0 0 10px 2px ${c}` }}
          animate={reduce ? undefined : { y: [0, -14, 0], opacity: [0.3, 1, 0.3] }} transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: d, ease: "easeInOut" }} />
      ))}
      {/* feixe e plataforma */}
      <div aria-hidden className="absolute bottom-0 left-1/2 h-[46%] w-[62%] max-w-lg -translate-x-1/2 [clip-path:polygon(28%_0,72%_0,100%_100%,0_100%)] bg-gradient-to-b from-accent/0 via-accent/10 to-accent/35" />
      <motion.div aria-hidden className="holo-ring absolute bottom-6 left-1/2 h-12 w-[72%] max-w-md -translate-x-1/2 rounded-[50%] border-2 border-accent/80 bg-accent/10"
        animate={reduce ? undefined : { opacity: [0.75, 1, 0.75] }} transition={{ duration: 3, repeat: Infinity }} />
      <div aria-hidden className="absolute bottom-[34px] left-1/2 h-7 w-[50%] max-w-xs -translate-x-1/2 rounded-[50%] border border-brand-soft/70 bg-brand/10" />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40, scale: 0.92 }}
        animate={reduce ? undefined : { opacity: 1, y: [0, -12, 0], scale: 1 }}
        transition={{ opacity: { duration: 0.8 }, scale: { duration: 0.8 }, y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
        className="relative z-10 mb-10 h-[78%] w-4/5 max-w-md"
      >
        <Image src={src} alt={alt} fill priority sizes="(max-width:768px) 80vw, 448px" className="object-contain drop-shadow-[0_20px_40px_rgba(110,231,183,.35)]" />
      </motion.div>
    </div>
  );
}
