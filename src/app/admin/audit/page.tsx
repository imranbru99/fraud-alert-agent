import { Badge, PageHeader, Pager } from "@/components/ui";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { keptQuery, one, paginate } from "@/lib/query";
import { requirePermission } from "@/lib/session";

export default async function AdminAuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requirePermission("audit.read");
  const query = await searchParams;
  const { page, pageSize, skip } = paginate(one(query.page), 20);
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      include: { actor: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.auditLog.count(),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="grid gap-6">
      <PageHeader title="Audit" description="Creates, updates, and deletes recorded by the signed-in actor." />
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="border border-black bg-surface p-4 text-sm dark:border-[#ff3b30]">
            <div className="flex flex-wrap items-center gap-2">
              <Badge value={row.action} />
              <span className="font-mono text-xs">{row.entity}</span>
              <span className="text-muted">{row.actor.email} · {formatDateTime(row.createdAt)}</span>
            </div>
            <p className="mt-2">{row.summary}</p>
          </li>
        ))}
        {!rows.length ? <li className="text-sm text-muted">The audit log is empty.</li> : null}
      </ul>
      <Pager page={page} pages={pages} hrefFor={(next) => `/admin/audit${keptQuery({}, next)}`} />
    </div>
  );
}
