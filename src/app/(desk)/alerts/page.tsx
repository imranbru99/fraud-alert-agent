import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, Flash, PageHeader } from "@/components/ui";
import { checklistScore } from "@/lib/checklist";
import { ALERT_STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { labelize } from "@/lib/labels";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";
import { buttonClass, buttonSecondary, inputClass } from "@/lib/styles";

export const metadata: Metadata = { title: "Alerts" };

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ notice?: string; status?: string; q?: string }> }) {
  const session = await requirePermission("alerts.read");
  const query = await searchParams;
  const status = one(query.status) ?? "";
  const q = one(query.q)?.trim() ?? "";
  const rows = await prisma.alert.findMany({
    where: {
      userId: session.user.id,
      deletedAt: null,
      ...(status && (ALERT_STATUSES as readonly string[]).includes(status) ? { status: status as (typeof ALERT_STATUSES)[number] } : {}),
      ...(q ? { merchant: { contains: q } } : {}),
    },
    include: { items: true },
    orderBy: { receivedOn: "desc" },
  });
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Alerts"
        description="Bank alerts you already received. Amounts are cents. Download includes merchant, channel, and checklist progress."
        action={
          <div className="flex gap-2">
            <a href="/api/export/alerts" className={buttonSecondary}>CSV</a>
            <Link href="/alerts/new" className={buttonClass}>Log alert</Link>
          </div>
        }
      />
      <Flash notice={one(query.notice)} />
      <form className="flex flex-wrap gap-2" method="get">
        <input className={inputClass + " max-w-xs"} name="q" defaultValue={q} placeholder="Merchant" aria-label="Search merchant" />
        <select className={inputClass + " max-w-[180px]"} name="status" defaultValue={status} aria-label="Status">
          <option value="">Any status</option>
          {ALERT_STATUSES.map((item) => (
            <option key={item} value={item}>{labelize(item)}</option>
          ))}
        </select>
        <button className={buttonSecondary} type="submit">Filter</button>
      </form>
      {rows.length ? (
        <ul className="grid gap-3">
          {rows.map((row) => {
            const score = checklistScore(row.items);
            return (
              <li key={row.id} className="grid gap-2 border border-black bg-surface p-4 dark:border-[#ff3b30] sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <Link href={`/alerts/${row.id}`} className="text-lg font-semibold">{row.merchant}</Link>
                  <p className="font-mono text-sm text-muted">
                    {formatCents(row.amountCents)} · {labelize(row.channel)} · {formatDate(row.receivedOn)} · {score.done}/{score.total}
                  </p>
                </div>
                <Badge value={row.status} />
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="No alerts on this filter" body="Log the merchant, the cents, and the channel from an alert you already have." href="/alerts/new" action="Log alert" />
      )}
    </div>
  );
}
