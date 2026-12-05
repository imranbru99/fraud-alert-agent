"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { rejectFullCard } from "@/lib/card";
import { statusFromChecklist } from "@/lib/checklist";
import { CHECKLIST_COPY, JOB_ALERT_OPEN } from "@/lib/constants";
import { parseDateInput } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { getFlags } from "@/lib/flags";
import { checked, parseForm, str } from "@/lib/form";
import { enqueueJob, processDueJobs } from "@/lib/jobs";
import { notifyUser } from "@/lib/notify";
import { hashPassword } from "@/lib/password";
import { requirePermission } from "@/lib/session";
import type { ActionState } from "@/lib/types";
import { alertCreateSchema, alertEditSchema, profileSchema, settingsSchema } from "@/lib/validators";

function go(path: string, notice: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}notice=${encodeURIComponent(notice)}`);
}

function cardFields(data: { merchant: string; bankName: string; cardLabel: string; referenceCode: string; notes: string; lastFour: string }) {
  return rejectFullCard({
    merchant: data.merchant,
    bankName: data.bankName,
    cardLabel: data.cardLabel,
    referenceCode: data.referenceCode,
    notes: data.notes,
    lastFour: data.lastFour,
  });
}

async function ownAlert(id: string, userId: string) {
  return prisma.alert.findFirst({
    where: { id, userId, deletedAt: null },
    include: { items: true },
  });
}

export async function createAlert(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("alerts.write");
  const parsed = parseForm(alertCreateSchema, {
    merchant: str(formData, "merchant"),
    amountCents: str(formData, "amountCents"),
    channel: str(formData, "channel"),
    receivedOn: str(formData, "receivedOn"),
    bankName: str(formData, "bankName"),
    cardLabel: str(formData, "cardLabel"),
    lastFour: str(formData, "lastFour"),
    referenceCode: str(formData, "referenceCode"),
    notes: str(formData, "notes"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const blocked = cardFields(parsed.data);
  if (blocked) return blocked;
  const receivedOn = parseDateInput(parsed.data.receivedOn);
  if (!receivedOn) return { fieldErrors: { receivedOn: "Choose the day the bank sent the alert." }, error: "Choose a date." };
  const created = await prisma.alert.create({
    data: {
      userId: session.user.id,
      merchant: parsed.data.merchant,
      amountCents: parsed.data.amountCents,
      channel: parsed.data.channel,
      receivedOn,
      bankName: parsed.data.bankName,
      cardLabel: parsed.data.cardLabel,
      lastFour: parsed.data.lastFour,
      referenceCode: parsed.data.referenceCode,
      notes: parsed.data.notes,
      status: "LOGGED",
    },
  });
  await enqueueJob(JOB_ALERT_OPEN, { alertId: created.id });
  await processDueJobs();
  const rows = await prisma.checklistItem.count({ where: { alertId: created.id } });
  await writeAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Alert",
    entityId: created.id,
    summary: `Logged a bank alert from ${created.merchant} for ${created.amountCents} cents.`,
  });
  redirect(`/alerts/${created.id}?notice=${rows ? "created" : "checklist-off"}`);
}

export async function updateAlert(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("alerts.write");
  const parsed = parseForm(alertEditSchema, {
    id: str(formData, "id"),
    merchant: str(formData, "merchant"),
    amountCents: str(formData, "amountCents"),
    channel: str(formData, "channel"),
    receivedOn: str(formData, "receivedOn"),
    bankName: str(formData, "bankName"),
    cardLabel: str(formData, "cardLabel"),
    lastFour: str(formData, "lastFour"),
    referenceCode: str(formData, "referenceCode"),
    notes: str(formData, "notes"),
    status: str(formData, "status"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const blocked = cardFields(parsed.data);
  if (blocked) return blocked;
  const existing = await ownAlert(parsed.data.id, session.user.id);
  if (!existing) return { error: "That alert is not on your desk." };
  const receivedOn = parseDateInput(parsed.data.receivedOn);
  if (!receivedOn) return { fieldErrors: { receivedOn: "Choose a date." }, error: "Choose a date." };
  await prisma.alert.update({
    where: { id: existing.id },
    data: {
      merchant: parsed.data.merchant,
      amountCents: parsed.data.amountCents,
      channel: parsed.data.channel,
      receivedOn,
      bankName: parsed.data.bankName,
      cardLabel: parsed.data.cardLabel,
      lastFour: parsed.data.lastFour,
      referenceCode: parsed.data.referenceCode,
      notes: parsed.data.notes,
      status: parsed.data.status,
    },
  });
  await writeAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "Alert",
    entityId: existing.id,
    summary: `Updated the ${parsed.data.merchant} alert.`,
  });
  redirect(`/alerts/${existing.id}?notice=saved`);
}

export async function deleteOwnAlert(formData: FormData) {
  const session = await requirePermission("alerts.delete");
  const id = str(formData, "id");
  const existing = await ownAlert(id, session.user.id);
  if (!existing) go("/alerts", "deleted");
  await prisma.alert.update({ where: { id: existing.id }, data: { deletedAt: new Date() } });
  await writeAudit({
    actorId: session.user.id,
    action: "DELETE",
    entity: "Alert",
    entityId: existing.id,
    summary: `Removed the ${existing.merchant} alert from the desk.`,
  });
  go("/alerts", "deleted");
}

export async function toggleChecklist(formData: FormData) {
  const session = await requirePermission("checklist.write");
  const id = str(formData, "id");
  const done = str(formData, "done") === "1";
  const item = await prisma.checklistItem.findFirst({
    where: { id },
    include: { alert: true },
  });
  if (!item || item.alert.deletedAt) go("/checklist", "saved");
  const staff = session.permissions.includes("admin.access");
  if (!staff && item.alert.userId !== session.user.id) go("/checklist", "own-alert");
  const flags = await getFlags();
  const back = str(formData, "scope") === "admin" && staff ? "/admin/checklist" : `/alerts/${item.alertId}`;
  if (!flags.checklistEnabled) go(back, "checklist-off");
  await prisma.checklistItem.update({
    where: { id: item.id },
    data: { done, doneAt: done ? new Date() : null },
  });
  const items = await prisma.checklistItem.findMany({ where: { alertId: item.alertId } });
  const status = statusFromChecklist(items);
  await prisma.alert.update({ where: { id: item.alertId }, data: { status } });
  const label = CHECKLIST_COPY[item.code as keyof typeof CHECKLIST_COPY]?.title ?? item.code;
  if (status === "CLOSED") {
    await notifyUser(item.alert.userId, {
      type: "CHECKLIST_DONE",
      title: `Response complete for ${item.alert.merchant}`,
      body: "Called the bank, card frozen, and dispute opened are all marked done on this alert.",
      href: `/alerts/${item.alertId}`,
    });
  }
  await writeAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "ChecklistItem",
    entityId: item.id,
    summary: `${done ? "Marked done" : "Reopened"}: ${label} on ${item.alert.merchant}.`,
  });
  go(back, status === "CLOSED" ? "checklist-complete" : "saved");
}

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("profile.write");
  const parsed = parseForm(profileSchema, {
    name: str(formData, "name"),
    email: str(formData, "email").toLowerCase(),
    city: str(formData, "city"),
    password: str(formData, "password"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const clash = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (clash && clash.id !== session.user.id && !clash.deletedAt) {
    return { fieldErrors: { email: "That email is already in use." }, error: "That email is already in use." };
  }
  const data: { name: string; email: string; city: string; passwordHash?: string } = {
    name: parsed.data.name,
    email: parsed.data.email,
    city: parsed.data.city,
  };
  if (parsed.data.password) {
    const strong = parsed.data.password.length >= 8 && /[A-Za-z]/.test(parsed.data.password) && /[0-9]/.test(parsed.data.password);
    if (!strong) {
      return { fieldErrors: { password: "Use at least 8 characters, with a letter and a number." }, error: "Check the new password." };
    }
    data.passwordHash = await hashPassword(parsed.data.password);
  }
  await prisma.user.update({ where: { id: session.user.id }, data });
  await writeAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "User",
    entityId: session.user.id,
    summary: "Updated the signed-in profile.",
  });
  redirect("/profile?notice=saved");
}

export async function updateDeskSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("profile.write");
  const parsed = parseForm(settingsSchema, { notifyInApp: checked(formData, "notifyInApp") });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  await prisma.user.update({ where: { id: session.user.id }, data: { notifyInApp: parsed.data.notifyInApp } });
  redirect("/settings?notice=saved");
}

export async function markNotificationRead(formData: FormData) {
  const session = await requirePermission("notifications.read");
  const id = str(formData, "id");
  await prisma.notification.updateMany({
    where: { id, userId: session.user.id, deletedAt: null },
    data: { readAt: new Date() },
  });
  go("/notifications", "read");
}

export async function markAllNotificationsRead() {
  const session = await requirePermission("notifications.read");
  await prisma.notification.updateMany({
    where: { userId: session.user.id, deletedAt: null, readAt: null },
    data: { readAt: new Date() },
  });
  go("/notifications", "read-all");
}
