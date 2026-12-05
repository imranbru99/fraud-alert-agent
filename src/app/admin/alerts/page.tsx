import { AlertFields } from "@/components/alert-fields";
import { BoundForm } from "@/components/bound-form";
import { DeleteForm } from "@/components/delete-form";
import { Badge, Flash, PageHeader } from "@/components/ui";
import { checklistScore } from "@/lib/checklist";
import { formatDate, toDateInput } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { labelize } from "@/lib/labels";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { formatCents } from "@/lib/site";
import { buttonSecondary } from "@/lib/styles";
import { deleteAdminAlert, queueAlertJob, saveAdminAlert } from "@/server/admin";

export default async function AdminAlertsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("alerts.read");
  const query = await searchParams;
  const [alerts, users] = await Promise.all([
    prisma.alert.findMany({
      where: { deletedAt: null },
      include: { items: true, user: { select: { email: true, name: true } } },
      orderBy: { receivedOn: "desc" },
    }),
    prisma.user.findMany({ where: { deletedAt: null }, orderBy: { email: "asc" }, select: { id: true, email: true } }),
  ]);
  const canWrite = session.permissions.includes("alerts.write");
  const canDelete = session.permissions.includes("alerts.delete");
  const canJobs = session.permissions.includes("jobs.run");
  return (
    <div className="grid gap-6">
      <PageHeader title="Alerts" description="Every logged bank alert. A new row queues ALERT_OPEN, which writes the three checklist items when the flag is on." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={saveAdminAlert} className="grid gap-3 border border-black bg-surface p-4 md:grid-cols-2 dark:border-[#ff3b30]" submitLabel="Log alert">
          <label className="grid gap-1.5 text-sm font-medium md:col-span-2">
            Account
            <select name="userId" className="border border-black bg-white px-3 py-2 dark:border-[#ff3b30] dark:bg-black" required defaultValue={users[0]?.id}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.email}</option>
              ))}
            </select>
          </label>
          <AlertFields withStatus />
        </BoundForm>
      ) : null}
      <ul className="grid gap-4">
        {alerts.map((alert) => {
          const score = checklistScore(alert.items);
          return (
            <li key={alert.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
              <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                <Badge value={alert.status} />
                <span className="font-semibold">{alert.merchant}</span>
                <span className="font-mono">{formatCents(alert.amountCents)}</span>
                <span className="text-muted">{alert.user.email} · {labelize(alert.channel)} · {formatDate(alert.receivedOn)} · {score.done}/{score.total}</span>
              </div>
              {canWrite ? (
                <BoundForm action={saveAdminAlert} className="grid gap-3 md:grid-cols-2" submitLabel="Save alert">
                  <input type="hidden" name="id" value={alert.id} />
                  <label className="grid gap-1.5 text-sm font-medium md:col-span-2">
                    Account
                    <select name="userId" className="border border-black bg-white px-3 py-2 dark:border-[#ff3b30] dark:bg-black" defaultValue={alert.userId}>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>{user.email}</option>
                      ))}
                    </select>
                  </label>
                  <AlertFields
                    idPrefix={alert.id}
                    withStatus
                    values={{
                      merchant: alert.merchant,
                      amountCents: alert.amountCents,
                      channel: alert.channel,
                      receivedOn: toDateInput(alert.receivedOn),
                      bankName: alert.bankName,
                      cardLabel: alert.cardLabel,
                      lastFour: alert.lastFour,
                      referenceCode: alert.referenceCode,
                      notes: alert.notes,
                      status: alert.status,
                    }}
                  />
                </BoundForm>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {canJobs ? (
                  <form action={queueAlertJob}>
                    <input type="hidden" name="alertId" value={alert.id} />
                    <button className={buttonSecondary} type="submit">Queue ALERT_OPEN</button>
                  </form>
                ) : null}
                {canDelete ? <DeleteForm action={deleteAdminAlert} id={alert.id} label="Remove alert" /> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
