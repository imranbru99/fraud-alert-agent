import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckToggle } from "@/components/check-toggle";
import { DeleteForm } from "@/components/delete-form";
import { Badge, Disclaimer, Flash, PageHeader } from "@/components/ui";
import { CHECKLIST_CODES, CHECKLIST_COPY } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { getFlags } from "@/lib/flags";
import { labelize } from "@/lib/labels";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";
import { buttonSecondary, cardClass } from "@/lib/styles";
import { deleteOwnAlert } from "@/server/desk";

export const metadata: Metadata = { title: "Alert" };

export default async function AlertDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const session = await requirePermission("alerts.read");
  const { id } = await params;
  const query = await searchParams;
  const alert = await prisma.alert.findFirst({
    where: { id, userId: session.user.id, deletedAt: null },
    include: { items: true },
  });
  if (!alert) notFound();
  const flags = await getFlags();
  const canWrite = session.permissions.includes("checklist.write");
  const byCode = new Map(alert.items.map((item) => [item.code, item]));
  return (
    <div className="grid gap-6">
      <PageHeader
        title={alert.merchant}
        description={`${alert.bankName} · ${alert.cardLabel}${alert.lastFour ? ` · ···· ${alert.lastFour}` : ""}`}
        action={
          <div className="flex gap-2">
            <Link href={`/alerts/${alert.id}/edit`} className={buttonSecondary}>Edit</Link>
          </div>
        }
      />
      <Flash notice={one(query.notice)} />
      <section className="grid gap-4 md:grid-cols-3">
        <article className={`${cardClass} bg-black text-white`}>
          <p className="text-xs uppercase tracking-[0.16em] text-[#ff6b63]">Amount</p>
          <p className="mt-2 font-mono text-4xl">{formatCents(alert.amountCents)}</p>
          <p className="mt-2 text-sm text-neutral-300">{alert.amountCents} cents</p>
        </article>
        <article className={cardClass}>
          <p className="text-sm text-muted">Channel</p>
          <p className="mt-2 text-2xl font-semibold">{labelize(alert.channel)}</p>
          <p className="mt-2 text-sm text-muted">Received {formatDate(alert.receivedOn)}</p>
        </article>
        <article className={cardClass}>
          <p className="text-sm text-muted">Status</p>
          <div className="mt-2"><Badge value={alert.status} /></div>
          <p className="mt-2 text-sm text-muted">Reference {alert.referenceCode || "none recorded"}</p>
        </article>
      </section>
      {alert.notes ? <p className="border border-black bg-surface p-4 text-sm leading-6 dark:border-[#ff3b30]">{alert.notes}</p> : null}
      <section className="grid gap-3">
        <h2 className="text-2xl font-semibold">Response checklist</h2>
        {!alert.items.length ? (
          <p className="text-sm text-muted">ALERT_OPEN has not written the three rows yet. If checklistEnabled is off, an admin must turn it on and retry the job.</p>
        ) : null}
        <ol className="grid gap-3">
          {CHECKLIST_CODES.map((code) => {
            const item = byCode.get(code);
            return (
              <li key={code} className="grid gap-3 border border-black bg-surface p-4 dark:border-[#ff3b30] md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="font-mono text-xs text-[#c1121f]">{code}</p>
                  <h3 className="text-lg font-semibold">{CHECKLIST_COPY[code].title}</h3>
                  <p className="text-sm leading-6 text-muted">{CHECKLIST_COPY[code].detail}</p>
                  {item?.doneAt ? <p className="mt-1 text-xs text-muted">Marked {formatDateTime(item.doneAt)}</p> : null}
                </div>
                {item && canWrite ? <CheckToggle itemId={item.id} done={item.done} disabled={!flags.checklistEnabled} /> : <Badge value={item?.done ? "CLOSED" : "LOGGED"} />}
              </li>
            );
          })}
        </ol>
      </section>
      <Disclaimer />
      {session.permissions.includes("alerts.delete") ? <DeleteForm action={deleteOwnAlert} id={alert.id} label="Remove alert" /> : null}
    </div>
  );
}
