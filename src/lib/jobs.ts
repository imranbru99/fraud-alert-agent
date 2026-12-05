import { CHECKLIST_CODES, JOB_ALERT_OPEN } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { getFlags } from "@/lib/flags";
import { notifyUser } from "@/lib/notify";

export type JobRunResult = {
  id: string;
  type: string;
  status: "COMPLETED" | "FAILED";
  error?: string;
};

export async function enqueueJob(type: string, payload: Record<string, unknown>, runAt = new Date()) {
  return prisma.job.create({
    data: {
      type,
      payload: JSON.stringify(payload),
      status: "PENDING",
      runAt,
      attempts: 0,
    },
  });
}

function readPayload(raw: string) {
  try {
    const value = JSON.parse(raw) as unknown;
    if (value && typeof value === "object") return value as Record<string, unknown>;
  } catch {
    return {};
  }
  return {};
}

async function openAlertChecklist(raw: string) {
  const flags = await getFlags();
  if (!flags.checklistEnabled) {
    throw new Error("checklistEnabled is off. Turn the flag on under Settings, then retry ALERT_OPEN.");
  }
  const alertId = String(readPayload(raw).alertId ?? "");
  if (!alertId) throw new Error("ALERT_OPEN needs an alertId.");
  const alert = await prisma.alert.findFirst({ where: { id: alertId, deletedAt: null } });
  if (!alert) throw new Error("That alert is not on the desk.");
  for (const code of CHECKLIST_CODES) {
    await prisma.checklistItem.upsert({
      where: { alertId_code: { alertId: alert.id, code } },
      create: { alertId: alert.id, code, done: false },
      update: { code },
    });
  }
  await notifyUser(alert.userId, {
    type: "ALERT_OPEN",
    title: `Checklist ready for ${alert.merchant}`,
    body: "Called the bank, card frozen, and dispute opened are on the alert. Mark each one after you do it with the bank. Hold Card does not call, freeze, or file.",
    href: `/alerts/${alert.id}`,
  });
}

async function runJob(job: { type: string; payload: string }) {
  if (job.type === JOB_ALERT_OPEN) {
    await openAlertChecklist(job.payload);
    return;
  }
  throw new Error(`Unknown job type ${job.type}`);
}

export async function processDueJobs(limit = 25): Promise<JobRunResult[]> {
  const jobs = await prisma.job.findMany({
    where: {
      status: { in: ["PENDING", "FAILED"] },
      runAt: { lte: new Date() },
      attempts: { lt: 5 },
    },
    orderBy: { runAt: "asc" },
    take: limit,
  });
  const results: JobRunResult[] = [];
  for (const job of jobs) {
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "RUNNING", attempts: { increment: 1 } },
    });
    try {
      await runJob(job);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "COMPLETED", lastError: null, processedAt: new Date() },
      });
      results.push({ id: job.id, type: job.type, status: "COMPLETED" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "FAILED", lastError: message.slice(0, 500) },
      });
      results.push({ id: job.id, type: job.type, status: "FAILED", error: message });
    }
  }
  return results;
}
