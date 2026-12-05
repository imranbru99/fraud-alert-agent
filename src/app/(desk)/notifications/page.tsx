import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHeader } from "@/components/ui";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { buttonSecondary } from "@/lib/styles";
import { markAllNotificationsRead, markNotificationRead } from "@/server/desk";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("notifications.read");
  const query = await searchParams;
  const rows = await prisma.notification.findMany({
    where: { userId: session.user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Notifications"
        description="In-app notes only. Hold Card does not email or text you."
        action={
          <form action={markAllNotificationsRead}>
            <button className={buttonSecondary} type="submit">Mark all read</button>
          </form>
        }
      />
      <Flash notice={one(query.notice)} />
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className={`border bg-surface p-4 ${row.readAt ? "border-black/30" : "border-black border-t-[3px] border-t-[#c1121f]"} dark:border-[#ff3b30]`}>
            <p className="text-xs font-mono text-muted">{row.type} · {formatDateTime(row.createdAt)}</p>
            <h2 className="mt-1 text-lg font-semibold">{row.title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted">{row.body}</p>
            <div className="mt-3 flex gap-3">
              {row.href ? <Link href={row.href} className="text-sm font-semibold text-[#c1121f]">Open</Link> : null}
              {!row.readAt ? (
                <form action={markNotificationRead}>
                  <input type="hidden" name="id" value={row.id} />
                  <button className="text-sm font-semibold" type="submit">Mark read</button>
                </form>
              ) : null}
            </div>
          </li>
        ))}
        {!rows.length ? <li className="text-sm text-muted">No notes yet. They appear when ALERT_OPEN finishes or a checklist closes.</li> : null}
      </ul>
    </div>
  );
}
