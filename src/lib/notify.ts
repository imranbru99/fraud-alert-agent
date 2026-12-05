import { prisma } from "@/lib/db";

export async function notifyUser(userId: string, input: { type: string; title: string; body: string; href: string }) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { notifyInApp: true, deletedAt: true },
  });
  if (!user || user.deletedAt || !user.notifyInApp) return;
  await prisma.notification.create({
    data: {
      userId,
      type: input.type,
      title: input.title,
      body: input.body,
      href: input.href,
    },
  });
}
