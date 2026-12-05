import { BoundForm } from "@/components/bound-form";
import { Field, TextArea } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { createNotification } from "@/server/admin";

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("notifications.read");
  const query = await searchParams;
  const [rows, users] = await Promise.all([
    prisma.notification.findMany({
      where: { deletedAt: null },
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.user.findMany({ where: { deletedAt: null }, orderBy: { email: "asc" }, select: { id: true, email: true } }),
  ]);
  const canWrite = session.permissions.includes("notifications.write");
  return (
    <div className="grid gap-6">
      <PageHeader title="Notifications" description="In-app notes. They stay inside Hold Card." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={createNotification} className="grid gap-3 border border-black bg-surface p-4 dark:border-[#ff3b30]" submitLabel="Send note">
          <label className="grid gap-1.5 text-sm font-medium">
            Person
            <select name="userId" className="border border-black bg-white px-3 py-2 dark:border-[#ff3b30] dark:bg-black" required defaultValue={users[0]?.id}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.email}</option>
              ))}
            </select>
          </label>
          <Field label="Title" name="title" required />
          <TextArea label="Body" name="body" required />
          <Field label="Link" name="href" hint="Optional path such as /alerts." />
        </BoundForm>
      ) : null}
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="border border-black bg-surface p-4 text-sm dark:border-[#ff3b30]">
            <p className="text-muted">{row.user.email} · {row.type} · {formatDateTime(row.createdAt)} {row.readAt ? "· read" : "· unread"}</p>
            <p className="mt-1 font-semibold">{row.title}</p>
            <p className="mt-1 text-muted">{row.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
