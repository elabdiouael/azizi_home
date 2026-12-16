import type { MetadataRoute } from "next";
import { resolveSiteUrl } from "@/lib/runtime-config";

export default function robots(): MetadataRoute.Robots {
  const base = resolveSiteUrl(process.env);
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/commande"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
