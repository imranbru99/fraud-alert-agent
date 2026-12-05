import type { Metadata } from "next";
import Link from "next/link";
import { StatusBarChart } from "@/components/charts";
import { Badge, Disclaimer } from "@/components/ui";
import { checklistScore } from "@/lib/checklist";
import { labelize } from "@/lib/labels";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { getFlags } from "@/lib/flags";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";
import { buttonClass, cardClass } from "@/lib/styles";

export const metadata: Metadata = { title: "Dashboard", description: "Open bank alerts and checklist progress." };

export default async function DashboardPage() {
  const session = await requirePermission("dashboard.view");
  const flags = await getFlags();
  const rows = await prisma.alert.findMany({
    where: { userId: session.user.id, deletedAt: null },
    include: { items: true },
    orderBy: { receivedOn: "desc" },
  });
  const open = rows.filter((row) => row.status !== "CLOSED");
  const closed = rows.filter((row) => row.status === "CLOSED");
  const channelMap = new Map<string, number>();
  for (const row of rows) channelMap.set(row.channel, (channelMap.get(row.channel) ?? 0) + 1);
  const chart = [...channelMap.entries()].map(([name, count]) => ({ name: labelize(name), count }));
  const cents = rows.reduce((sum, row) => sum + row.amountCents, 0);
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-[3px] border-[#c1121f] pb-4">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Your hold desk</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Each card is an alert the bank already sent. The checklist is the record of what you did next. Hold Card does not call, freeze, or file.
          </p>
        </div>
        <Link href="/alerts/new" className={buttonClass}>
          Log an alert
        </Link>
      </div>
      {!flags.checklistEnabled ? (
        <p className="border border-[#c1121f] bg-[#fde8e8] px-4 py-3 text-sm text-[#7f1d1d]">
          checklistEnabled is off. New alerts still save, but ALERT_OPEN will not write the three rows until an admin turns the flag on.
        </p>
      ) : null}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Alerts", rows.length],
          ["Still open", open.length],
          ["Closed", closed.length],
          ["Logged cents", formatCents(cents)],
        ].map(([label, value]) => (
          <article key={String(label)} className={cardClass}>
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 font-mono text-3xl">{value}</p>
          </article>
        ))}
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <article className={cardClass}>
          <h2 className="text-2xl font-semibold">Still open</h2>
          <ul className="mt-4 grid gap-3">
            {open.map((row) => {
              const score = checklistScore(row.items);
              return (
                <li key={row.id} className="flex items-center justify-between gap-3 border-b border-black pb-3 last:border-0 dark:border-[#ff3b30]">
                  <div>
                    <Link href={`/alerts/${row.id}`} className="font-semibold">{row.merchant}</Link>
                    <p className="font-mono text-sm text-muted">{formatCents(row.amountCents)} · {score.done}/{score.total} · {formatDate(row.receivedOn)}</p>
                  </div>
                  <Badge value={row.status} />
                </li>
              );
            })}
            {!open.length ? <li className="text-sm text-muted">No open alert. Closed rows stay in the list.</li> : null}
          </ul>
        </article>
        <article className={cardClass}>
          <h2 className="text-2xl font-semibold">Channels</h2>
          <div className="mt-4">
            <StatusBarChart data={chart} />
          </div>
        </article>
      </section>
      <Disclaimer />
    </div>
  );
}
