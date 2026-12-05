import { CheckToggle } from "@/components/check-toggle";
import { Badge, Flash, PageHeader } from "@/components/ui";
import { CHECKLIST_COPY } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { getFlags } from "@/lib/flags";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";

export default async function AdminChecklistPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("checklist.read");
  const query = await searchParams;
  const flags = await getFlags();
  const items = await prisma.checklistItem.findMany({
    where: { alert: { deletedAt: null } },
    include: { alert: { include: { user: { select: { email: true } } } } },
    orderBy: [{ done: "asc" }, { updatedAt: "desc" }],
  });
  const canWrite = session.permissions.includes("checklist.write");
  return (
    <div className="grid gap-6">
      <PageHeader title="Checklist" description="Called the bank, card frozen, and dispute opened. Toggles stay off while checklistEnabled is off." />
      <Flash notice={one(query.notice)} />
      <p className="text-sm text-muted">checklistEnabled is {flags.checklistEnabled ? "on" : "off"}.</p>
      <ul className="grid gap-3">
        {items.map((item) => (
          <li key={item.id} className="grid gap-2 border border-black bg-surface p-4 dark:border-[#ff3b30] md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="font-semibold">{item.alert.merchant} · {formatCents(item.alert.amountCents)}</p>
              <p className="text-sm text-muted">
                {CHECKLIST_COPY[item.code as keyof typeof CHECKLIST_COPY]?.title ?? item.code} · {item.alert.user.email}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge value={item.code} />
              {canWrite ? <CheckToggle itemId={item.id} done={item.done} disabled={!flags.checklistEnabled} scope="admin" /> : null}
            </div>
          </li>
        ))}
        {!items.length ? <li className="text-sm text-muted">No checklist rows. Run ALERT_OPEN after an alert is logged.</li> : null}
      </ul>
    </div>
  );
}
