import type { Metadata } from "next";

export const SITE_URL = "https://www.sacramentoaiagency.com";
export const SITE_NAME = "Sacramento AI Agency";

// 1200×630 share card in public/.
const SHARE_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Sacramento AI Agency: AI coaching, assessments and Build Days",
};

// Title, description, canonical, Open Graph and Twitter tags for one page.
// A page's openGraph replaces the layout's, so every field is set here.
export function pageMeta({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  };
}
