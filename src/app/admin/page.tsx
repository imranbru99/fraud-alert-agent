import Link from "next/link";
import { StatusPieChart } from "@/components/charts";
import { PageHeader } from "@/components/ui";
import { labelize } from "@/lib/labels";
import { prisma } from "@/lib/db";
import { getFlags } from "@/lib/flags";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";
import { cardClass } from "@/lib/styles";

export default async function AdminHomePage() {
  await requirePermission("admin.access");
  const [alerts, users, openJobs, flags] = await Promise.all([
    prisma.alert.findMany({ where: { deletedAt: null }, include: { items: true } }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.job.count({ where: { status: { in: ["PENDING", "FAILED"] } } }),
    getFlags(),
  ]);
  const cents = alerts.reduce((sum, row) => sum + row.amountCents, 0);
  const doneItems = alerts.reduce((sum, row) => sum + row.items.filter((item) => item.done).length, 0);
  const statusMap = new Map<string, number>();
  for (const row of alerts) statusMap.set(row.status, (statusMap.get(row.status) ?? 0) + 1);
  const chart = [...statusMap.entries()].map(([name, count]) => ({ name: labelize(name), count }));
  const stats = [
    ["People", String(users)],
    ["Alerts", String(alerts.length)],
    ["Checklist done", String(doneItems)],
    ["Open jobs", String(openJobs)],
    ["Logged cents", formatCents(cents)],
    ["checklistEnabled", flags.checklistEnabled ? "On" : "Off"],
  ];
  return (
    <div className="grid gap-6">
      <PageHeader title="Console" description="Review alerts the account holders logged. Staff can work the queue. Only an admin edits roles or deletes people." />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([label, value]) => (
          <article key={label} className={cardClass}>
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 font-mono text-3xl">{value}</p>
          </article>
        ))}
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <article className={cardClass}>
          <h2 className="text-2xl font-semibold">Alert status</h2>
          <StatusPieChart data={chart} />
        </article>
        <article className={cardClass}>
          <h2 className="text-2xl font-semibold">Recent merchants</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            {alerts.slice(0, 6).map((row) => (
              <li key={row.id} className="flex justify-between gap-3 border-b border-black/20 py-2 dark:border-[#ff3b30]">
                <span>{row.merchant}</span>
                <span className="font-mono">{formatCents(row.amountCents)}</span>
              </li>
            ))}
            {!alerts.length ? <li className="text-muted">No alerts yet.</li> : null}
          </ul>
          <Link href="/admin/alerts" className="mt-4 inline-block text-sm font-semibold text-[#c1121f]">Open alerts</Link>
        </article>
      </section>
    </div>
  );
}
