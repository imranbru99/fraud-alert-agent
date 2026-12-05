import { BoundForm } from "@/components/bound-form";
import { DeleteForm } from "@/components/delete-form";
import { Field } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deleteMedia, saveMedia } from "@/server/admin";

export default async function AdminMediaPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("media.read");
  const query = await searchParams;
  const rows = await prisma.mediaAsset.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
  const canWrite = session.permissions.includes("media.write");
  const canDelete = session.permissions.includes("media.delete");
  return (
    <div className="grid gap-6">
      <PageHeader title="Media" description="Metadata only. Do not attach a photo of a card or a file that contains a full card number." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={saveMedia} className="grid gap-3 border border-black bg-surface p-4 md:grid-cols-2 dark:border-[#ff3b30]" submitLabel="Add record">
          <Field label="Title" name="title" required />
          <Field label="File name" name="fileName" required />
          <Field label="MIME type" name="mimeType" required defaultValue="text/plain" />
          <Field label="Size in bytes" name="sizeBytes" type="number" defaultValue={0} />
          <Field label="URL" name="url" required defaultValue="/mark.svg" />
          <Field label="Alt text" name="alt" />
        </BoundForm>
      ) : null}
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
            {canWrite ? (
              <BoundForm action={saveMedia} className="grid gap-3 md:grid-cols-2" submitLabel="Save record">
                <input type="hidden" name="id" value={row.id} />
                <Field label="Title" name="title" id={`${row.id}-title`} required defaultValue={row.title} />
                <Field label="File name" name="fileName" id={`${row.id}-file`} required defaultValue={row.fileName} />
                <Field label="MIME type" name="mimeType" id={`${row.id}-mime`} required defaultValue={row.mimeType} />
                <Field label="Size in bytes" name="sizeBytes" id={`${row.id}-size`} type="number" defaultValue={row.sizeBytes} />
                <Field label="URL" name="url" id={`${row.id}-url`} required defaultValue={row.url} />
                <Field label="Alt text" name="alt" id={`${row.id}-alt`} defaultValue={row.alt} />
              </BoundForm>
            ) : (
              <p>{row.title}</p>
            )}
            {canDelete ? <div className="mt-3"><DeleteForm action={deleteMedia} id={row.id} /></div> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
