import type { AlertStatus } from "@prisma/client";
import { CHECKLIST_CODES } from "@/lib/constants";

export function statusFromChecklist(items: { done: boolean }[]): AlertStatus {
  if (!items.length) return "LOGGED";
  const done = items.filter((item) => item.done).length;
  if (done === items.length && items.length >= CHECKLIST_CODES.length) return "CLOSED";
  if (done > 0) return "IN_PROGRESS";
  return "LOGGED";
}

export function checklistScore(items: { code: string; done: boolean }[]) {
  const done = items.filter((item) => item.done && (CHECKLIST_CODES as readonly string[]).includes(item.code)).length;
  return { done, total: CHECKLIST_CODES.length };
}
