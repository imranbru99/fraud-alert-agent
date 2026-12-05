import type { Metadata } from "next";
import { Badge, PageHeader, Pager } from "@/components/ui";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { keptQuery, one, paginate } from "@/lib/query";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Activity" };

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await requireUser();
  const query = await searchParams;
  const { page, pageSize, skip } = paginate(one(query.page), 15);
  const where = { actorId: session.user.id };
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip, take: pageSize }),
    prisma.auditLog.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="grid gap-6">
      <PageHeader title="Activity" description="Changes you made on this desk. The console keeps a wider audit for staff." />
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="border border-black bg-surface p-4 text-sm dark:border-[#ff3b30]">
            <div className="flex flex-wrap items-center gap-2">
              <Badge value={row.action} />
              <span className="font-mono text-xs">{row.entity}</span>
              <span className="text-muted">{formatDateTime(row.createdAt)}</span>
            </div>
            <p className="mt-2">{row.summary}</p>
          </li>
        ))}
        {!rows.length ? <li className="text-sm text-muted">No activity yet.</li> : null}
      </ul>
      <Pager page={page} pages={pages} hrefFor={(next) => `/activity${keptQuery({}, next)}`} />
    </div>
  );
}
