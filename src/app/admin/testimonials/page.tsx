import { BoundForm } from "@/components/bound-form";
import { DeleteForm } from "@/components/delete-form";
import { CheckField, Field, TextArea } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deleteTestimonial, saveTestimonial } from "@/server/admin";

export default async function AdminTestimonialsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("testimonials.read");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } });
  const canWrite = session.permissions.includes("testimonials.write");
  const canDelete = session.permissions.includes("testimonials.delete");
  return (
    <div className="grid gap-6">
      <PageHeader title="Stories" description="Short quotes from people using the response log. They appear on the home page when published." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={saveTestimonial} className="grid gap-3 border border-black bg-surface p-4 md:grid-cols-2 dark:border-[#ff3b30]" submitLabel="Add story">
          <Field label="Name" name="name" required />
          <Field label="Role" name="roleTitle" required />
          <Field label="Sort" name="sortOrder" type="number" defaultValue={rows.length} />
          <TextArea label="Quote" name="quote" required />
          <CheckField label="Published" name="published" defaultChecked />
        </BoundForm>
      ) : null}
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
            {canWrite ? (
              <BoundForm action={saveTestimonial} className="grid gap-3 md:grid-cols-2" submitLabel="Save story">
                <input type="hidden" name="id" value={row.id} />
                <Field label="Name" name="name" id={`${row.id}-name`} required defaultValue={row.name} />
                <Field label="Role" name="roleTitle" id={`${row.id}-role`} required defaultValue={row.roleTitle} />
                <Field label="Sort" name="sortOrder" id={`${row.id}-sort`} type="number" defaultValue={row.sortOrder} />
                <TextArea label="Quote" name="quote" id={`${row.id}-quote`} required defaultValue={row.quote} />
                <CheckField label="Published" name="published" id={`${row.id}-published`} defaultChecked={row.published} />
              </BoundForm>
            ) : (
              <p>{row.quote}</p>
            )}
            {canDelete ? <div className="mt-3"><DeleteForm action={deleteTestimonial} id={row.id} /></div> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
