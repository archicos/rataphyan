import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rataphyan",
    short_name: "Rataphyan",
    description: "Keuangan, tugas, dan catatan pribadi",
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f6f9",
    theme_color: "#0b6470",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
