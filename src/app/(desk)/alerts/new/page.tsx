import type { Metadata } from "next";
import { AlertFields } from "@/components/alert-fields";
import { BoundForm } from "@/components/bound-form";
import { Disclaimer, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/session";
import { createAlert } from "@/server/desk";

export const metadata: Metadata = { title: "Log an alert" };

export default async function NewAlertPage() {
  await requirePermission("alerts.write");
  return (
    <div className="grid gap-6">
      <PageHeader title="Log an alert" description="Use the details from the bank message you already received. Amount is cents. Leave the full card number out." />
      <Disclaimer />
      <BoundForm action={createAlert} className="grid gap-4 md:grid-cols-2" submitLabel="Save and open checklist">
        <AlertFields />
      </BoundForm>
    </div>
  );
}
