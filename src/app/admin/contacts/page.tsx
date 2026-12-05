import { DeleteForm } from "@/components/delete-form";
import { Badge, Flash, PageHeader } from "@/components/ui";
import { CONTACT_STATUSES } from "@/lib/constants";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { labelize } from "@/lib/labels";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { buttonSecondary } from "@/lib/styles";
import { deleteContact, updateContact } from "@/server/admin";

export default async function AdminContactsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("contacts.read");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
  const canWrite = session.permissions.includes("contacts.write");
  const canDelete = session.permissions.includes("contacts.delete");
  return (
    <div className="grid gap-6">
      <PageHeader title="Contact" description="Messages saved from the public form. Nothing is emailed." />
      <Flash notice={one(query.notice)} />
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
            <div className="flex flex-wrap items-center gap-2">
              <Badge value={row.status} />
              <span className="font-semibold">{row.name}</span>
              <span className="text-sm text-muted">{row.email} · {row.topic} · {formatDateTime(row.createdAt)}</span>
            </div>
            <p className="mt-2 text-sm leading-6">{row.body}</p>
            {canWrite ? (
              <form action={updateContact} className="mt-3 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={row.id} />
                <select name="status" defaultValue={row.status} className="border border-black bg-white px-3 py-2 text-sm dark:border-[#ff3b30] dark:bg-black" aria-label="Status">
                  {CONTACT_STATUSES.map((status) => (
                    <option key={status} value={status}>{labelize(status)}</option>
                  ))}
                </select>
                <button className={buttonSecondary} type="submit">Update</button>
              </form>
            ) : null}
            {canDelete ? <div className="mt-3"><DeleteForm action={deleteContact} id={row.id} /></div> : null}
          </li>
        ))}
        {!rows.length ? <li className="text-sm text-muted">No messages yet.</li> : null}
      </ul>
    </div>
  );
}
