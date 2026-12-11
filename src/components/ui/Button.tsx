import Link from "next/link";
const base = "inline-flex items-center justify-center rounded-md px-5 py-3 font-semibold transition focus-visible:outline-2 focus-visible:outline-accent";
const variants = {
  primary: "bg-brand text-void hover:bg-brand-soft",
  ghost: "border border-white/20 text-ink hover:border-accent hover:text-accent",
};
export function ButtonLink({ href, children, variant = "primary" }:
  { href: string; children: React.ReactNode; variant?: keyof typeof variants }) {
  return <Link href={href} className={`${base} ${variants[variant]}`}>{children}</Link>;
}
