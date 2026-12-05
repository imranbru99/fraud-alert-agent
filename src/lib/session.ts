import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, signSession } from "@/lib/jwt";
import type { PermissionKey } from "@/lib/permissions";
import type { Session } from "@/lib/types";

const WEEK = 60 * 60 * 24 * 7;

export async function setSessionCookie(userId: string, adminAccess: boolean) {
  const token = await signSession(userId, adminAccess);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEEK,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { verifySessionToken } = await import("@/lib/jwt");
  const verified = await verifySessionToken(token);
  if (!verified) return null;
  const user = await prisma.user.findFirst({
    where: { id: verified.userId, deletedAt: null },
    select: {
      id: true,
      email: true,
      name: true,
      city: true,
      notifyInApp: true,
      roles: {
        where: { role: { deletedAt: null } },
        select: {
          role: {
            select: {
              name: true,
              permissions: { select: { permission: { select: { key: true } } } },
            },
          },
        },
      },
    },
  });
  if (!user) return null;
  const roles = user.roles.map((row) => row.role.name);
  const permissions = [...new Set(user.roles.flatMap((row) => row.role.permissions.map((item) => item.permission.key)))];
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      city: user.city,
      notifyInApp: user.notifyInApp,
    },
    roles,
    permissions,
  };
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function requirePermission(permission: PermissionKey | string) {
  const session = await requireUser();
  if (!session.permissions.includes(permission)) redirect("/forbidden");
  return session;
}
