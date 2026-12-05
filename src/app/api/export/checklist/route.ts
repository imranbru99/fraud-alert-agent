import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session || !session.permissions.includes("export.read")) {
    return NextResponse.json({ error: "Export permission required." }, { status: 403 });
  }
  const all = session.permissions.includes("admin.access");
  const rows = await prisma.checklistItem.findMany({
    where: { alert: { deletedAt: null, ...(all ? {} : { userId: session.user.id }) } },
    include: { alert: { include: { user: { select: { email: true } } } } },
    orderBy: { createdAt: "asc" },
  });
  const csv = toCsv([
    ["id", "alertId", "email", "merchant", "code", "done", "doneAt"],
    ...rows.map((row) => [
      row.id,
      row.alertId,
      row.alert.user.email,
      row.alert.merchant,
      row.code,
      row.done ? "yes" : "no",
      formatDateTime(row.doneAt),
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=checklist.csv",
    },
  });
}
