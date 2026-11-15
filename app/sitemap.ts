import type { MetadataRoute } from "next";
import { posts } from "@/content/journal";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  const pages: MetadataRoute.Sitemap = [
    { url: u("/"), changeFrequency: "monthly", priority: 1 },
    { url: u("/work"), changeFrequency: "monthly", priority: 0.9 },
    { url: u("/studio"), changeFrequency: "yearly", priority: 0.7 },
    { url: u("/approach"), changeFrequency: "yearly", priority: 0.7 },
    { url: u("/journal"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/drawings"), changeFrequency: "yearly", priority: 0.6 },
    { url: u("/contact"), changeFrequency: "yearly", priority: 0.8 },
    { url: u("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: u("/accessibility"), changeFrequency: "yearly", priority: 0.2 },
    { url: u("/credits"), changeFrequency: "yearly", priority: 0.1 },
  ];
  return [
    ...pages,
    ...projects.map((p) => ({
      url: u(`/work/${p.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.8,
      images: [u(`/images/${p.hero}.jpg`)],
    })),
    ...posts.map((p) => ({
      url: u(`/journal/${p.slug}`),
      lastModified: p.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
