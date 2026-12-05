import type { Metadata } from "next";
import { BoundForm } from "@/components/bound-form";
import { Field } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { updateProfile } from "@/server/desk";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("profile.write");
  const query = await searchParams;
  return (
    <div className="grid gap-6">
      <PageHeader title="Profile" description="Name and city stay on the desk. Leave the password blank to keep the current one." />
      <Flash notice={one(query.notice)} />
      <BoundForm action={updateProfile} className="grid max-w-xl gap-4" submitLabel="Save profile">
        <Field label="Name" name="name" required defaultValue={session.user.name} />
        <Field label="Email" name="email" type="email" required defaultValue={session.user.email} />
        <Field label="City" name="city" required defaultValue={session.user.city} />
        <Field label="New password" name="password" type="password" autoComplete="new-password" hint="Optional. 8 characters, with a letter and a number." />
      </BoundForm>
    </div>
  );
}
