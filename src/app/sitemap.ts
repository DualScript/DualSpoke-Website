import type { MetadataRoute } from "next";

// Served at /sitemap.xml. Add new pages here as they ship.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.dualspoke.com",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://www.dualspoke.com/privacy-policy",
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
