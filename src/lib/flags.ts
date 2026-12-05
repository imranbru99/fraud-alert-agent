import { FLAG_CHECKLIST } from "@/lib/constants";
import { prisma } from "@/lib/db";

export async function getFlags() {
  const row = await prisma.setting.findUnique({ where: { key: FLAG_CHECKLIST } });
  return { checklistEnabled: (row?.value ?? "true") === "true" };
}

export async function getSetting(key: string, fallback: string) {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}
