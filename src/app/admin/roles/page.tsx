import { BoundForm } from "@/components/bound-form";
import { DeleteForm } from "@/components/delete-form";
import { Field, TextArea } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deleteRole, saveRole } from "@/server/admin";

export default async function AdminRolesPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("roles.read");
  const query = await searchParams;
  const [roles, permissions] = await Promise.all([
    prisma.role.findMany({
      where: { deletedAt: null },
      include: { permissions: true, users: true },
      orderBy: { name: "asc" },
    }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  const canWrite = session.permissions.includes("roles.write");
  return (
    <div className="grid gap-6">
      <PageHeader title="Roles" description="Staff can read this page. Only an admin can change permissions. ADMIN, STAFF, and USER are built in and cannot be deleted." />
      <Flash notice={one(query.notice)} />
      {!canWrite ? <p className="border border-[#c1121f] bg-[#fde8e8] px-4 py-3 text-sm text-[#7f1d1d]">You can review roles. Editing them requires roles.write, which staff do not have.</p> : null}
      {canWrite ? (
        <BoundForm action={saveRole} className="grid gap-3 border border-black bg-surface p-4 dark:border-[#ff3b30]" submitLabel="Create role">
          <Field label="Name" name="name" required hint="Uppercase, such as REVIEWER." />
          <TextArea label="Description" name="description" required />
          <fieldset className="grid gap-2 md:grid-cols-2">
            <legend className="text-sm font-medium">Permissions</legend>
            {permissions.map((permission) => (
              <label key={permission.id} className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="permissionId" value={permission.id} className="mt-1 accent-[#c1121f]" />
                <span><span className="font-mono text-xs">{permission.key}</span><br />{permission.description}</span>
              </label>
            ))}
          </fieldset>
        </BoundForm>
      ) : null}
      <ul className="grid gap-4">
        {roles.map((role) => {
          const selected = new Set(role.permissions.map((item) => item.permissionId));
          return (
            <li key={role.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
              <p className="mb-3 text-sm text-muted">{role.name} · {role.users.length} people · {role.system ? "built in" : "custom"}</p>
              {canWrite ? (
                <BoundForm action={saveRole} className="grid gap-3" submitLabel="Save role">
                  <input type="hidden" name="id" value={role.id} />
                  <Field label="Name" name="name" id={`${role.id}-name`} required defaultValue={role.name} />
                  <TextArea label="Description" name="description" id={`${role.id}-description`} required defaultValue={role.description} />
                  <fieldset className="grid gap-2 md:grid-cols-2">
                    <legend className="text-sm font-medium">Permissions</legend>
                    {permissions.map((permission) => (
                      <label key={permission.id} className="flex items-start gap-2 text-sm">
                        <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} className="mt-1 accent-[#c1121f]" />
                        <span className="font-mono text-xs">{permission.key}</span>
                      </label>
                    ))}
                  </fieldset>
                </BoundForm>
              ) : (
                <p className="text-sm">{role.description}</p>
              )}
              {canWrite && !role.system ? <div className="mt-3"><DeleteForm action={deleteRole} id={role.id} label="Delete role" /></div> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
