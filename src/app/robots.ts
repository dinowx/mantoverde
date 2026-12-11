import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/minha-colecao", "/mensagens", "/auth", "/redefinir-senha"] }], sitemap: `${base}/sitemap.xml` };
}
