import { BoundForm } from "@/components/bound-form";
import { DeleteForm } from "@/components/delete-form";
import { CheckField, Field } from "@/components/fields";
import { Flash, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { createUser, deleteUser, updateUser } from "@/server/admin";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("users.read");
  const query = await searchParams;
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null },
      include: { roles: { include: { role: true } } },
      orderBy: { email: "asc" },
    }),
    prisma.role.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }),
  ]);
  const canWrite = session.permissions.includes("users.write");
  const canRoles = session.permissions.includes("roles.write");
  const canDelete = session.permissions.includes("users.delete");
  return (
    <div className="grid gap-6">
      <PageHeader title="People" description="Staff can add accounts and edit names. Only an admin can change a role or delete an account. A role change takes effect after the person signs in again." />
      <Flash notice={one(query.notice)} />
      {canWrite ? (
        <BoundForm action={createUser} className="grid gap-3 border border-black bg-surface p-4 md:grid-cols-2 dark:border-[#ff3b30]" submitLabel="Create account">
          <Field label="Name" name="name" required />
          <Field label="Email" name="email" type="email" required />
          <Field label="Password" name="password" type="password" required />
          <Field label="City" name="city" required />
          {canRoles ? (
            <label className="grid gap-1.5 text-sm font-medium">
              Role
              <select name="roleId" className="border border-black bg-white px-3 py-2 dark:border-[#ff3b30] dark:bg-black" defaultValue={roles.find((role) => role.name === "USER")?.id}>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </label>
          ) : (
            <p className="text-sm text-muted">New accounts are created as USER. Role changes are limited to admins.</p>
          )}
        </BoundForm>
      ) : null}
      <ul className="grid gap-4">
        {users.map((user) => {
          const roleId = user.roles[0]?.roleId ?? "";
          return (
            <li key={user.id} className="border border-black bg-surface p-4 dark:border-[#ff3b30]">
              <p className="mb-3 text-sm text-muted">{user.email} · {user.roles.map((row) => row.role.name).join(", ") || "No role"} · joined {formatDate(user.createdAt)}</p>
              {canWrite ? (
                <BoundForm action={updateUser} className="grid gap-3 md:grid-cols-2" submitLabel="Save account">
                  <input type="hidden" name="id" value={user.id} />
                  <Field label="Name" name="name" id={`${user.id}-name`} required defaultValue={user.name} />
                  <Field label="City" name="city" id={`${user.id}-city`} required defaultValue={user.city} />
                  {canRoles ? (
                    <label className="grid gap-1.5 text-sm font-medium">
                      Role
                      <select name="roleId" id={`${user.id}-role`} className="border border-black bg-white px-3 py-2 dark:border-[#ff3b30] dark:bg-black" defaultValue={roleId}>
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <p className="text-sm text-muted">Role edits require an admin.</p>
                  )}
                  <CheckField label="In-app notifications" name="notifyInApp" id={`${user.id}-notify`} defaultChecked={user.notifyInApp} />
                </BoundForm>
              ) : null}
              {canDelete && user.id !== session.user.id ? <div className="mt-3"><DeleteForm action={deleteUser} id={user.id} label="Delete account" /></div> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
