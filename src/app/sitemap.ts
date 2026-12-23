import type { MetadataRoute } from "next";
import { navigation, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...navigation.map((n) => n.href), "/privacy-policy"].map((path) => ({
    url: path === "/" ? siteUrl : `${siteUrl}${path}`,
  }));
}
