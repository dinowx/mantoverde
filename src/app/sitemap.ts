import type { MetadataRoute } from "next";
import { getShirts } from "@/lib/shirts";
import { getSiteUrl } from "@/lib/site-url";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const fixed = ["", "/museu", "/ranking", "/historia", "/comunidade", "/marketplace", "/privacidade", "/termos"].map((p) => ({ url: `${base}${p}` }));
  const shirts = (await getShirts()).filter((s) => !s.demo && !s.isRare).map((s) => ({ url: `${base}/camisa/${s.slug}` }));
  return [...fixed, ...shirts];
}
