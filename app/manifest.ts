import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sacramento AI Agency",
    short_name: "Sac AI",
    description: "AI coaching, assessments and Build Days in Sacramento.",
    start_url: "/",
    display: "browser",
    background_color: "#f4f2ed",
    theme_color: "#f4f2ed",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
