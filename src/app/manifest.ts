import type { MetadataRoute } from "next";
import { business } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: business.name,
    short_name: "Maurya RO",
    start_url: "/",
    display: "browser",
    background_color: "#f1f7f7",
    theme_color: "#5d6b6b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
