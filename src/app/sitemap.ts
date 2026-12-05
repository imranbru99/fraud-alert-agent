import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const posts = await prisma.blogPost.findMany({
    where: { published: true, deletedAt: null },
    select: { slug: true, updatedAt: true },
  });
  const staticRoutes = ["", "/about", "/features", "/pricing", "/blog", "/contact", "/privacy", "/terms", "/login", "/register", "/channels", "/steps", "/faq"].map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: new Date(),
  }));
  return [...staticRoutes, ...posts.map((post) => ({ url: `${base}/blog/${post.slug}`, lastModified: post.updatedAt }))];
}
