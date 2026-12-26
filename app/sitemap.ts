import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// The date each page's content last changed. Update it when you edit the page.
const PAGES: [path: string, lastModified: string][] = [
  ["", "2026-12-26"],
  ["/pricing", "2026-12-26"],
  ["/assessment", "2026-12-26"],
  ["/about", "2026-12-26"],
  ["/industries", "2026-12-26"],
  ["/case-study/energy", "2026-12-26"],
  ["/book", "2026-12-26"],
  ["/contact", "2026-12-23"],
  ["/trust", "2026-12-26"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(([path, lastModified]) => ({ url: `${SITE_URL}${path}`, lastModified }));
}
