import type { AuditAction } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function writeAudit(input: {
  actorId: string;
  action: AuditAction;
  entity: string;
  entityId: string;
  summary: string;
}) {
  await prisma.auditLog.create({ data: input });
}
