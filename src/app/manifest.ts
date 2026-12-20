import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MERITWISE",
    short_name: "MERITWISE",
    description: "Learn smarter. Achieve more. All-inclusive professional courses with verifiable certification.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F5EF",
    theme_color: "#101011",
    lang: "en-IN",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
