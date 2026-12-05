import type { Metadata } from "next";
import Link from "next/link";
import { CheckToggle } from "@/components/check-toggle";
import { Badge, Flash, PageHeader } from "@/components/ui";
import { CHECKLIST_COPY } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { getFlags } from "@/lib/flags";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";
import { buttonSecondary } from "@/lib/styles";

export const metadata: Metadata = { title: "Checklist" };

export default async function ChecklistPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("checklist.read");
  const query = await searchParams;
  const flags = await getFlags();
  const items = await prisma.checklistItem.findMany({
    where: { alert: { userId: session.user.id, deletedAt: null } },
    include: { alert: true },
    orderBy: [{ done: "asc" }, { createdAt: "desc" }],
  });
  const canWrite = session.permissions.includes("checklist.write");
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Checklist"
        description="Every response row on your alerts. Done means you already handled that step with the bank."
        action={<a href="/api/export/checklist" className={buttonSecondary}>CSV</a>}
      />
      <Flash notice={one(query.notice)} />
      <ul className="grid gap-3">
        {items.map((item) => {
          const copy = CHECKLIST_COPY[item.code as keyof typeof CHECKLIST_COPY];
          return (
            <li key={item.id} className="grid gap-3 border border-black bg-surface p-4 dark:border-[#ff3b30] md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <Link href={`/alerts/${item.alertId}`} className="font-semibold">{item.alert.merchant}</Link>
                <p className="text-sm text-muted">{copy?.title ?? item.code} · {formatCents(item.alert.amountCents)}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge value={item.done ? "CLOSED" : "LOGGED"} />
                {canWrite ? <CheckToggle itemId={item.id} done={item.done} disabled={!flags.checklistEnabled} /> : null}
              </div>
            </li>
          );
        })}
        {!items.length ? <li className="text-sm text-muted">No checklist rows yet. Log an alert so ALERT_OPEN can write them.</li> : null}
      </ul>
    </div>
  );
}
