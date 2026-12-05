import { BoundForm } from "@/components/bound-form";
import { DeleteForm } from "@/components/delete-form";
import { CheckField, Field, TextArea } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";
import { deletePlan, savePlan } from "@/server/admin";

export default async function AdminPricingPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("pricing.read");
  const query = await searchParams;
  const rows = await prisma.pricingPlan.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } });
  const canWrite = session.permissions.includes("pricing.write");
  const canDelete = session.permissions.includes("pricing.delete");
  return (
    <div className="grid gap-6">
      <PageHeader title="Pricing" description="Monthly price is stored in cents. One feature per line." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={savePlan} className="grid gap-3 border border-black bg-surface p-4 md:grid-cols-2 dark:border-[#ff3b30]" submitLabel="Add plan">
          <Field label="Name" name="name" required />
          <Field label="Monthly cents" name="monthlyPriceCents" type="number" required defaultValue={0} />
          <Field label="Sort" name="sortOrder" type="number" defaultValue={rows.length} />
          <TextArea label="Description" name="description" required />
          <TextArea label="Features" name="features" required hint="One line each." />
          <CheckField label="Highlighted" name="highlighted" />
          <CheckField label="Active" name="active" defaultChecked />
        </BoundForm>
      ) : null}
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
            <p className="mb-2 font-mono text-sm">{formatCents(row.monthlyPriceCents)}</p>
            {canWrite ? (
              <BoundForm action={savePlan} className="grid gap-3 md:grid-cols-2" submitLabel="Save plan">
                <input type="hidden" name="id" value={row.id} />
                <Field label="Name" name="name" id={`${row.id}-name`} required defaultValue={row.name} />
                <Field label="Monthly cents" name="monthlyPriceCents" id={`${row.id}-cents`} type="number" required defaultValue={row.monthlyPriceCents} />
                <Field label="Sort" name="sortOrder" id={`${row.id}-sort`} type="number" defaultValue={row.sortOrder} />
                <TextArea label="Description" name="description" id={`${row.id}-description`} required defaultValue={row.description} />
                <TextArea label="Features" name="features" id={`${row.id}-features`} required defaultValue={row.features} />
                <CheckField label="Highlighted" name="highlighted" id={`${row.id}-hi`} defaultChecked={row.highlighted} />
                <CheckField label="Active" name="active" id={`${row.id}-active`} defaultChecked={row.active} />
              </BoundForm>
            ) : (
              <h2 className="text-xl font-semibold">{row.name}</h2>
            )}
            {canDelete ? <div className="mt-3"><DeleteForm action={deletePlan} id={row.id} /></div> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
