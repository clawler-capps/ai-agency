import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// AI search, citation and training crawlers, named so they are plainly allowed.
const AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
];

// A named group replaces the "*" group for that bot, so both carry the same rules.
// /questionnaire is a private, share-only page.
const rules = { allow: "/", disallow: ["/api/", "/questionnaire"] };

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...rules },
      { userAgent: AI_BOTS, ...rules },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
