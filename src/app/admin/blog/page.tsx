import { BoundForm } from "@/components/bound-form";
import { DeleteForm } from "@/components/delete-form";
import { CheckField, Field, TextArea } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deletePost, savePost } from "@/server/admin";

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("blog.read");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ where: { deletedAt: null }, orderBy: { updatedAt: "desc" } });
  const canWrite = session.permissions.includes("blog.write");
  const canDelete = session.permissions.includes("blog.delete");
  return (
    <div className="grid gap-6">
      <PageHeader title="Journal" description="Notes about keeping a response log. Published posts appear on the public journal." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={savePost} className="grid gap-3 border border-black bg-surface p-4 dark:border-[#ff3b30]" submitLabel="Publish note">
          <Field label="Title" name="title" required />
          <Field label="Slug" name="slug" required hint="Lowercase letters, numbers, and hyphens." />
          <TextArea label="Excerpt" name="excerpt" required />
          <TextArea label="Content" name="content" required hint="Separate paragraphs with a blank line. Start a line with ## for a heading." />
          <CheckField label="Published" name="published" defaultChecked />
        </BoundForm>
      ) : null}
      <ul className="grid gap-4">
        {posts.map((post) => (
          <li key={post.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
            <p className="mb-2 text-sm text-muted">{post.published ? "Published" : "Draft"} · /blog/{post.slug}</p>
            {canWrite ? (
              <BoundForm action={savePost} className="grid gap-3" submitLabel="Save note">
                <input type="hidden" name="id" value={post.id} />
                <Field label="Title" name="title" id={`${post.id}-title`} required defaultValue={post.title} />
                <Field label="Slug" name="slug" id={`${post.id}-slug`} required defaultValue={post.slug} />
                <TextArea label="Excerpt" name="excerpt" id={`${post.id}-excerpt`} required defaultValue={post.excerpt} />
                <TextArea label="Content" name="content" id={`${post.id}-content`} required defaultValue={post.content} />
                <CheckField label="Published" name="published" id={`${post.id}-published`} defaultChecked={post.published} />
              </BoundForm>
            ) : (
              <h2 className="text-xl font-semibold">{post.title}</h2>
            )}
            {canDelete ? <div className="mt-3"><DeleteForm action={deletePost} id={post.id} label="Remove note" /></div> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
