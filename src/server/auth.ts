"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, str } from "@/lib/form";
import { hashPassword, verifyPassword } from "@/lib/password";
import { clearSessionCookie, setSessionCookie } from "@/lib/session";
import { safeNext } from "@/lib/site";
import type { ActionState } from "@/lib/types";
import { loginSchema, registerSchema } from "@/lib/validators";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(loginSchema, {
    email: str(formData, "email").toLowerCase(),
    password: str(formData, "password"),
    next: str(formData, "next"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    include: {
      roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
    },
  });
  if (!user || user.deletedAt) return { error: "Email or password is incorrect." };
  const matches = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!matches) return { error: "Email or password is incorrect." };
  const permissions = user.roles
    .filter((row) => !row.role.deletedAt)
    .flatMap((row) => row.role.permissions.map((item) => item.permission.key));
  await setSessionCookie(user.id, permissions.includes("admin.access"));
  redirect(safeNext(parsed.data.next));
}

export async function register(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(registerSchema, {
    name: str(formData, "name"),
    email: str(formData, "email").toLowerCase(),
    password: str(formData, "password"),
    city: str(formData, "city"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing && !existing.deletedAt) {
    return { fieldErrors: { email: "An account with that email already exists." }, error: "That email is already on a desk." };
  }
  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role || role.deletedAt) return { error: "Registration is unavailable until the USER role exists." };
  const passwordHash = await hashPassword(parsed.data.password);
  const user = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: parsed.data.name,
          city: parsed.data.city,
          passwordHash,
          deletedAt: null,
          roles: { deleteMany: {}, create: { roleId: role.id } },
        },
      })
    : await prisma.user.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          city: parsed.data.city,
          passwordHash,
          roles: { create: { roleId: role.id } },
        },
      });
  await setSessionCookie(user.id, false);
  redirect("/dashboard");
}

export async function logout() {
  await clearSessionCookie();
  redirect("/");
}
