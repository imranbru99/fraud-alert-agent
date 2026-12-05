import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlertFields } from "@/components/alert-fields";
import { BoundForm } from "@/components/bound-form";
import { PageHeader } from "@/components/ui";
import { toDateInput } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { updateAlert } from "@/server/desk";

export const metadata: Metadata = { title: "Edit alert" };

export default async function EditAlertPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requirePermission("alerts.write");
  const { id } = await params;
  const alert = await prisma.alert.findFirst({ where: { id, userId: session.user.id, deletedAt: null } });
  if (!alert) notFound();
  return (
    <div className="grid gap-6">
      <PageHeader title={`Edit ${alert.merchant}`} description="Changing the merchant or amount does not reset the checklist." />
      <BoundForm action={updateAlert} className="grid gap-4 md:grid-cols-2" submitLabel="Save alert">
        <input type="hidden" name="id" value={alert.id} />
        <AlertFields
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
    </div>
  );
}
