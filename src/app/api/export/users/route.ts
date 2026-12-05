import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session || !session.permissions.includes("users.read") || !session.permissions.includes("export.read")) {
    return NextResponse.json({ error: "User export requires users.read." }, { status: 403 });
  }
  const rows = await prisma.user.findMany({
    where: { deletedAt: null },
    include: { roles: { include: { role: true } } },
    orderBy: { email: "asc" },
  });
  const csv = toCsv([
    ["name", "email", "city", "roles", "notifyInApp", "created"],
    ...rows.map((row) => [
      row.name,
      row.email,
      row.city,
      row.roles.map((item) => item.role.name).join("|"),
      row.notifyInApp ? "yes" : "no",
      formatDate(row.createdAt),
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=people.csv",
    },
  });
}
