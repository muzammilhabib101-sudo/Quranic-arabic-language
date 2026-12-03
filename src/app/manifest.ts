import type { MetadataRoute } from "next";
import { asset } from "@/lib/base-path";

// Web app manifest: lets phones and desktops install the site as an app.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: asset("/"),
    name: "Quranic Arabic · قرآنی عربی",
    short_name: "قرآنی عربی",
    description:
      "Learn the Arabic of the Quran word by word — roots, patterns and meanings, explained simply in Urdu and English.",
    lang: "ur",
    dir: "auto",
    start_url: asset("/"),
    scope: asset("/"),
    display: "standalone",
    orientation: "portrait",
    background_color: "#0f1115",
    theme_color: "#0f1115",
    categories: ["education", "books"],
    icons: [
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: asset("/icons/maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "مشق · Practice", url: asset("/ur/practice/") },
      { name: "کورس · Course", url: asset("/ur/course/") },
    ],
  };
}
