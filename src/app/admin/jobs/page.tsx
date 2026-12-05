import { DeleteForm } from "@/components/delete-form";
import { Badge, Flash, PageHeader } from "@/components/ui";
import { JOB_ALERT_OPEN } from "@/lib/constants";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { buttonClass, buttonSecondary } from "@/lib/styles";
import { deleteJob, retryJob, runDueJobs } from "@/server/admin";

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const session = await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40 });
  const canRun = session.permissions.includes("jobs.run");
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Jobs"
        description={`${JOB_ALERT_OPEN} writes the three checklist rows for the alertId in the payload when checklistEnabled is on. Queue it from an alert, then run due jobs, or run npm run jobs.`}
      />
      <Flash notice={one(query.notice)} />
      {canRun ? (
        <form action={runDueJobs}>
          <button className={buttonClass} type="submit">Run due jobs</button>
        </form>
      ) : null}
      <ul className="grid gap-3">
        {jobs.map((job) => (
          <li key={job.id} className="border border-black bg-surface p-4 text-sm dark:border-[#ff3b30]">
            <div className="flex flex-wrap items-center gap-2">
              <Badge value={job.status} />
              <span className="font-mono text-xs">{job.type}</span>
              <span className="text-muted">{formatDateTime(job.createdAt)} · attempts {job.attempts}</span>
            </div>
            <p className="mt-2 break-all font-mono text-xs">{job.payload}</p>
            {job.lastError ? <p className="mt-2 text-[#c1121f]">{job.lastError}</p> : null}
            {job.processedAt ? <p className="mt-1 text-muted">Processed {formatDateTime(job.processedAt)}</p> : null}
            {canRun ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <form action={retryJob}>
                  <input type="hidden" name="id" value={job.id} />
                  <button className={buttonSecondary} type="submit">Retry</button>
                </form>
                <DeleteForm action={deleteJob} id={job.id} />
              </div>
            ) : null}
          </li>
        ))}
        {!jobs.length ? <li className="text-sm text-muted">The queue is empty.</li> : null}
      </ul>
    </div>
  );
}
