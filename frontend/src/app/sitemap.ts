import type { MetadataRoute } from "next";

const SITE_URL = "https://ai-analytics-platform-theta.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/features",
    "/ai-data-analyst",
    "/data-cleaning",
    "/business-intelligence",
    "/use-cases",
    "/pricing",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ];

  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
