import type { MetadataRoute } from "next";
import { getShirts } from "@/lib/shirts";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const fixed = ["", "/museu", "/ranking", "/historia", "/marketplace", "/privacidade", "/termos"].map((p) => ({ url: `${base}${p}` }));
  const shirts = (await getShirts()).filter((s) => !s.demo).map((s) => ({ url: `${base}/camisa/${s.slug}` }));
  return [...fixed, ...shirts];
}
