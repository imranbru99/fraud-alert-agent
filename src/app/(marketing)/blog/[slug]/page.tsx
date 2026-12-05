import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true, deletedAt: null } });
  if (!post) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, published: true, deletedAt: null },
    include: { author: { select: { name: true } } },
  });
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <Link href="/blog" className="text-sm font-semibold text-[#c1121f]">
        Journal
      </Link>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">
        {post.author.name} · {formatDate(post.publishedAt)}
      </p>
      <div className="mt-6">
        <Article content={post.content} />
      </div>
    </article>
  );
}
