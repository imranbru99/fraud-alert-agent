import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Journal", description: "Notes on keeping a bank-alert response log." };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true, deletedAt: null },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Journal</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">Notes from the desk.</h1>
      <ul className="mt-8 grid gap-6">
        {posts.map((post) => (
          <li key={post.id} className="border-t-[3px] border-[#c1121f] pt-4">
            <p className="text-xs text-muted">{formatDate(post.publishedAt)}</p>
            <h2 className="mt-1 text-2xl font-semibold">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">{post.excerpt}</p>
          </li>
        ))}
        {!posts.length ? <li className="text-sm text-muted">No published notes yet.</li> : null}
      </ul>
    </article>
  );
}
