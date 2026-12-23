import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MonExp — Daily Safe-to-Spend",
    short_name: "MonExp",
    description:
      "Dark-mode-first personal finance dashboard with daily safe-to-spend, rollover tracking, and INR precision.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#6d28d9",
    orientation: "portrait",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
