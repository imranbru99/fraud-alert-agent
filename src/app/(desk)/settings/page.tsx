import type { Metadata } from "next";
import { BoundForm } from "@/components/bound-form";
import { CheckField } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { getFlags, getSetting } from "@/lib/flags";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { cardClass } from "@/lib/styles";
import { updateDeskSettings } from "@/server/desk";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("profile.write");
  const query = await searchParams;
  const [flags, note, user] = await Promise.all([
    getFlags(),
    getSetting("deskNote", ""),
    prisma.user.findUnique({ where: { id: session.user.id }, select: { notifyInApp: true } }),
  ]);
  return (
    <div className="grid gap-6">
      <PageHeader title="Settings" description="In-app notices are yours. The checklist flag is an admin setting for the whole install." />
      <Flash notice={one(query.notice)} />
      <article className={cardClass}>
        <p className="text-sm text-muted">checklistEnabled</p>
        <p className="mt-1 text-2xl font-semibold">{flags.checklistEnabled ? "On" : "Off"}</p>
        <p className="mt-2 text-sm leading-6 text-muted">
          When this is on, ALERT_OPEN writes Called the bank, Card frozen, and Dispute opened. When it is off, those rows are not created and existing rows cannot be toggled.
        </p>
        {note ? <p className="mt-3 text-sm">{note}</p> : null}
      </article>
      <BoundForm action={updateDeskSettings} className="grid max-w-xl gap-4" submitLabel="Save notices">
        <CheckField label="Show in-app notifications" name="notifyInApp" defaultChecked={user?.notifyInApp ?? true} />
      </BoundForm>
    </div>
  );
}
