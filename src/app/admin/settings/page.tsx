import { BoundForm } from "@/components/bound-form";
import { CheckField, Field, TextArea } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { FLAG_CHECKLIST } from "@/lib/constants";
import { getSetting } from "@/lib/flags";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { saveSettings } from "@/server/admin";

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("settings.read");
  const query = await searchParams;
  const [flag, supportEmail, deskNote] = await Promise.all([
    getSetting(FLAG_CHECKLIST, "true"),
    getSetting("supportEmail", "me@imrandev.bd"),
    getSetting("deskNote", ""),
  ]);
  const canWrite = session.permissions.includes("settings.write");
  return (
    <div className="grid gap-6">
      <PageHeader title="Settings" description="checklistEnabled controls whether ALERT_OPEN writes the three checklist rows and whether those rows can be marked." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={saveSettings} className="grid max-w-xl gap-4" submitLabel="Save settings">
          <CheckField label="checklistEnabled" name="checklistEnabled" defaultChecked={flag === "true"} />
          <Field label="Support email" name="supportEmail" type="email" required defaultValue={supportEmail} />
          <TextArea label="Desk note" name="deskNote" defaultValue={deskNote} />
        </BoundForm>
      ) : (
        <p className="text-sm">checklistEnabled is {flag === "true" ? "on" : "off"}.</p>
      )}
    </div>
  );
}
