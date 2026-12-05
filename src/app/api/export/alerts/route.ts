import { NextResponse } from "next/server";
import { checklistScore } from "@/lib/checklist";
import { toCsv } from "@/lib/csv";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatCents } from "@/lib/site";

export async function GET() {
  const session = await getSession();
  if (!session || !session.permissions.includes("export.read")) {
    return NextResponse.json({ error: "Export permission required." }, { status: 403 });
  }
  const all = session.permissions.includes("admin.access");
  const rows = await prisma.alert.findMany({
    where: { deletedAt: null, ...(all ? {} : { userId: session.user.id }) },
    include: { user: { select: { email: true, name: true } }, items: true },
    orderBy: { receivedOn: "asc" },
  });
  const csv = toCsv([
    ["id", "person", "email", "merchant", "amountCents", "amount", "channel", "receivedOn", "bank", "cardLabel", "lastFour", "reference", "status", "checklistDone", "notes"],
    ...rows.map((row) => {
      const score = checklistScore(row.items);
      return [
        row.id,
        row.user.name,
        row.user.email,
        row.merchant,
        row.amountCents,
        formatCents(row.amountCents),
        row.channel,
        formatDate(row.receivedOn),
        row.bankName,
        row.cardLabel,
        row.lastFour,
        row.referenceCode,
        row.status,
        `${score.done}/${score.total}`,
        row.notes,
      ];
    }),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=alerts.csv",
    },
  });
}
