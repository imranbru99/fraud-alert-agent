"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { rejectFullCard } from "@/lib/card";
import { FLAG_CHECKLIST, JOB_ALERT_OPEN } from "@/lib/constants";
import { parseDateInput } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { checked, parseForm, str } from "@/lib/form";
import { enqueueJob, processDueJobs } from "@/lib/jobs";
import { hashPassword } from "@/lib/password";
import { PERMISSIONS } from "@/lib/permissions";
import { requirePermission } from "@/lib/session";
import type { ActionState } from "@/lib/types";
import {
  adminAlertSchema,
  contactUpdateSchema,
  mediaSchema,
  notificationSchema,
  planSchema,
  postSchema,
  roleSchema,
  testimonialSchema,
  userCreateSchema,
  userUpdateSchema,
  workspaceSettingsSchema,
} from "@/lib/validators";

function go(path: string, notice: string): never {
  redirect(`${path}?notice=${encodeURIComponent(notice)}`);
}

function ids(formData: FormData, key: string) {
  return formData.getAll(key).filter((value): value is string => typeof value === "string" && value.length > 0);
}

async function adminCount() {
  return prisma.user.count({
    where: { deletedAt: null, roles: { some: { role: { name: "ADMIN", deletedAt: null } } } },
  });
}

function cardBlock(data: { merchant: string; bankName: string; cardLabel: string; referenceCode: string; notes: string; lastFour: string }) {
  return rejectFullCard({
    merchant: data.merchant,
    bankName: data.bankName,
    cardLabel: data.cardLabel,
    referenceCode: data.referenceCode,
    notes: data.notes,
    lastFour: data.lastFour,
  });
}

export async function saveAdminAlert(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("alerts.write");
  const parsed = parseForm(adminAlertSchema, {
    id: str(formData, "id") || undefined,
    userId: str(formData, "userId"),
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
  const blocked = cardBlock(parsed.data);
  if (blocked) return blocked;
  const receivedOn = parseDateInput(parsed.data.receivedOn);
  if (!receivedOn) return { fieldErrors: { receivedOn: "Choose a date." }, error: "Choose a date." };
  const owner = await prisma.user.findFirst({ where: { id: parsed.data.userId, deletedAt: null } });
  if (!owner) return { error: "Choose an account that still exists." };
  const data = {
    userId: owner.id,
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
  };
  if (parsed.data.id) {
    const existing = await prisma.alert.findFirst({ where: { id: parsed.data.id, deletedAt: null } });
    if (!existing) return { error: "That alert was removed." };
    await prisma.alert.update({ where: { id: existing.id }, data });
    await writeAudit({
      actorId: session.user.id,
      action: "UPDATE",
      entity: "Alert",
      entityId: existing.id,
      summary: `Updated the ${data.merchant} alert from the console.`,
    });
    go("/admin/alerts", "saved");
  }
  const created = await prisma.alert.create({ data });
  await enqueueJob(JOB_ALERT_OPEN, { alertId: created.id });
  await processDueJobs();
  await writeAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Alert",
    entityId: created.id,
    summary: `Logged ${data.merchant} for ${owner.email}.`,
  });
  const rows = await prisma.checklistItem.count({ where: { alertId: created.id } });
  go("/admin/alerts", rows ? "created" : "checklist-off");
}

export async function deleteAdminAlert(formData: FormData) {
  const session = await requirePermission("alerts.delete");
  const id = str(formData, "id");
  const existing = await prisma.alert.findFirst({ where: { id, deletedAt: null } });
  if (!existing) go("/admin/alerts", "deleted");
  await prisma.alert.update({ where: { id }, data: { deletedAt: new Date() } });
  await writeAudit({
    actorId: session.user.id,
    action: "DELETE",
    entity: "Alert",
    entityId: id,
    summary: `Removed the ${existing.merchant} alert from the console.`,
  });
  go("/admin/alerts", "deleted");
}

export async function queueAlertJob(formData: FormData) {
  const session = await requirePermission("jobs.run");
  const alertId = str(formData, "alertId");
  const alert = await prisma.alert.findFirst({ where: { id: alertId, deletedAt: null } });
  if (!alert) go("/admin/jobs", "saved");
  await enqueueJob(JOB_ALERT_OPEN, { alertId: alert.id, requestedBy: session.user.id });
  await writeAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Job",
    entityId: alert.id,
    summary: `Queued ALERT_OPEN for ${alert.merchant}.`,
  });
  go("/admin/jobs", "queued");
}

export async function runDueJobs() {
  const session = await requirePermission("jobs.run");
  await processDueJobs();
  await writeAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "Job",
    entityId: "queue",
    summary: "Ran due jobs.",
  });
  go("/admin/jobs", "ran");
}

export async function retryJob(formData: FormData) {
  const session = await requirePermission("jobs.run");
  const id = str(formData, "id");
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) go("/admin/jobs", "saved");
  await prisma.job.update({
    where: { id },
    data: { status: "PENDING", runAt: new Date(), lastError: null, attempts: 0 },
  });
  await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "Job", entityId: id, summary: `Requeued ${job.type}.` });
  go("/admin/jobs", "queued");
}

export async function deleteJob(formData: FormData) {
  const session = await requirePermission("jobs.run");
  const id = str(formData, "id");
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) go("/admin/jobs", "deleted");
  await prisma.job.delete({ where: { id } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "Job", entityId: id, summary: `Removed job ${job.type}.` });
  go("/admin/jobs", "deleted");
}

export async function createUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("users.write");
  const canAssignRole = session.permissions.includes("roles.write");
  const parsed = parseForm(userCreateSchema, {
    name: str(formData, "name"),
    email: str(formData, "email").toLowerCase(),
    password: str(formData, "password"),
    city: str(formData, "city"),
    roleId: canAssignRole ? str(formData, "roleId") : undefined,
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing && !existing.deletedAt) return { fieldErrors: { email: "That email already has an account." }, error: "That email already has an account." };
  const role = canAssignRole && parsed.data.roleId
    ? await prisma.role.findFirst({ where: { id: parsed.data.roleId, deletedAt: null } })
    : await prisma.role.findFirst({ where: { name: "USER", deletedAt: null } });
  if (!role) return { error: "Choose a role that still exists." };
  const passwordHash = await hashPassword(parsed.data.password);
  const user = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: parsed.data.name,
          city: parsed.data.city,
          passwordHash,
          deletedAt: null,
          roles: { deleteMany: {}, create: { roleId: role.id } },
        },
      })
    : await prisma.user.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          city: parsed.data.city,
          passwordHash,
          roles: { create: { roleId: role.id } },
        },
      });
  await writeAudit({ actorId: session.user.id, action: "CREATE", entity: "User", entityId: user.id, summary: `Created account ${user.email} as ${role.name}.` });
  go("/admin/users", "created");
}

export async function updateUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("users.write");
  const canAssignRole = session.permissions.includes("roles.write");
  const parsed = parseForm(userUpdateSchema, {
    id: str(formData, "id"),
    name: str(formData, "name"),
    city: str(formData, "city"),
    roleId: canAssignRole ? str(formData, "roleId") : undefined,
    notifyInApp: checked(formData, "notifyInApp"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const user = await prisma.user.findFirst({
    where: { id: parsed.data.id, deletedAt: null },
    include: { roles: { include: { role: true } } },
  });
  if (!user) return { error: "That account was removed." };
  const currentlyAdmin = user.roles.some((row) => row.role.name === "ADMIN" && !row.role.deletedAt);
  if (canAssignRole && parsed.data.roleId) {
    const role = await prisma.role.findFirst({ where: { id: parsed.data.roleId, deletedAt: null } });
    if (!role) return { error: "Choose a role that still exists." };
    if (currentlyAdmin && role.name !== "ADMIN" && (await adminCount()) <= 1) go("/admin/users", "last-admin");
    await prisma.userRole.deleteMany({ where: { userId: user.id } });
    await prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, city: parsed.data.city, notifyInApp: parsed.data.notifyInApp },
  });
  await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "User", entityId: user.id, summary: `Updated account ${user.email}.` });
  go("/admin/users", "saved");
}

export async function deleteUser(formData: FormData) {
  const session = await requirePermission("users.delete");
  const id = str(formData, "id");
  if (id === session.user.id) go("/admin/users", "self");
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null },
    include: { roles: { include: { role: true } } },
  });
  if (!user) go("/admin/users", "deleted");
  const currentlyAdmin = user.roles.some((row) => row.role.name === "ADMIN");
  if (currentlyAdmin && (await adminCount()) <= 1) go("/admin/users", "last-admin");
  await prisma.user.update({ where: { id }, data: { deletedAt: new Date() } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "User", entityId: id, summary: `Removed account ${user.email}.` });
  go("/admin/users", "deleted");
}

export async function saveRole(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("roles.write");
  const parsed = parseForm(roleSchema, {
    id: str(formData, "id") || undefined,
    name: str(formData, "name").toUpperCase(),
    description: str(formData, "description"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const allowed = new Set(PERMISSIONS.map((item) => item.key));
  const permissionIds = ids(formData, "permissionId");
  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds }, key: { in: [...allowed] } } });
  if (parsed.data.id) {
    const existing = await prisma.role.findFirst({ where: { id: parsed.data.id, deletedAt: null } });
    if (!existing) return { error: "That role was removed." };
    if (existing.system && existing.name !== parsed.data.name) return { error: "Built-in role names stay fixed." };
    if (existing.name === "ADMIN" && !permissions.some((item) => item.key === "admin.access")) {
      return { error: "The ADMIN role keeps admin.access so the console cannot be locked." };
    }
    const clash = await prisma.role.findUnique({ where: { name: parsed.data.name } });
    if (clash && clash.id !== existing.id) return { fieldErrors: { name: "That role name is taken." }, error: "That role name is taken." };
    await prisma.role.update({ where: { id: existing.id }, data: { name: parsed.data.name, description: parsed.data.description } });
    await prisma.rolePermission.deleteMany({ where: { roleId: existing.id } });
    if (permissions.length) {
      await prisma.rolePermission.createMany({ data: permissions.map((item) => ({ roleId: existing.id, permissionId: item.id })) });
    }
    await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "Role", entityId: existing.id, summary: `Updated role ${parsed.data.name}.` });
  } else {
    const clash = await prisma.role.findUnique({ where: { name: parsed.data.name } });
    if (clash && !clash.deletedAt) return { fieldErrors: { name: "That role name is taken." }, error: "That role name is taken." };
    const created = clash
      ? await prisma.role.update({
          where: { id: clash.id },
          data: {
            description: parsed.data.description,
            deletedAt: null,
            permissions: { deleteMany: {}, create: permissions.map((item) => ({ permissionId: item.id })) },
          },
        })
      : await prisma.role.create({
          data: {
            name: parsed.data.name,
            description: parsed.data.description,
            permissions: { create: permissions.map((item) => ({ permissionId: item.id })) },
          },
        });
    await writeAudit({ actorId: session.user.id, action: "CREATE", entity: "Role", entityId: created.id, summary: `Created role ${parsed.data.name}.` });
  }
  go("/admin/roles", "saved");
}

export async function deleteRole(formData: FormData) {
  const session = await requirePermission("roles.write");
  const id = str(formData, "id");
  const role = await prisma.role.findFirst({ where: { id, deletedAt: null }, include: { users: true } });
  if (!role) go("/admin/roles", "deleted");
  if (role.system) go("/admin/roles", "system-role");
  if (role.users.length) go("/admin/roles", "role-busy");
  await prisma.role.update({ where: { id }, data: { deletedAt: new Date() } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "Role", entityId: id, summary: `Removed role ${role.name}.` });
  go("/admin/roles", "deleted");
}

export async function savePost(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("blog.write");
  const parsed = parseForm(postSchema, {
    id: str(formData, "id") || undefined,
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    excerpt: str(formData, "excerpt"),
    content: str(formData, "content"),
    published: checked(formData, "published"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const publishedAt = parsed.data.published ? new Date() : null;
  if (parsed.data.id) {
    const existing = await prisma.blogPost.findFirst({ where: { id: parsed.data.id, deletedAt: null } });
    if (!existing) return { error: "That post was removed." };
    const clash = await prisma.blogPost.findUnique({ where: { slug: parsed.data.slug } });
    if (clash && clash.id !== existing.id) return { fieldErrors: { slug: "That slug is taken." }, error: "That slug is taken." };
    await prisma.blogPost.update({
      where: { id: existing.id },
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        published: parsed.data.published,
        publishedAt: parsed.data.published ? existing.publishedAt ?? publishedAt : null,
      },
    });
    await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "BlogPost", entityId: existing.id, summary: `Updated ${parsed.data.title}.` });
  } else {
    const clash = await prisma.blogPost.findUnique({ where: { slug: parsed.data.slug } });
    if (clash && !clash.deletedAt) return { fieldErrors: { slug: "That slug is taken." }, error: "That slug is taken." };
    const created = await prisma.blogPost.create({
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        published: parsed.data.published,
        publishedAt,
        authorId: session.user.id,
      },
    });
    await writeAudit({ actorId: session.user.id, action: "CREATE", entity: "BlogPost", entityId: created.id, summary: `Created ${parsed.data.title}.` });
  }
  go("/admin/blog", "saved");
}

export async function deletePost(formData: FormData) {
  const session = await requirePermission("blog.delete");
  const id = str(formData, "id");
  await prisma.blogPost.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date(), published: false } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "BlogPost", entityId: id, summary: "Removed a journal post." });
  go("/admin/blog", "deleted");
}

export async function saveTestimonial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("testimonials.write");
  const parsed = parseForm(testimonialSchema, {
    id: str(formData, "id") || undefined,
    name: str(formData, "name"),
    roleTitle: str(formData, "roleTitle"),
    quote: str(formData, "quote"),
    published: checked(formData, "published"),
    sortOrder: str(formData, "sortOrder"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const data = {
    name: parsed.data.name,
    roleTitle: parsed.data.roleTitle,
    quote: parsed.data.quote,
    published: parsed.data.published,
    sortOrder: parsed.data.sortOrder,
  };
  if (parsed.data.id) {
    await prisma.testimonial.update({ where: { id: parsed.data.id }, data });
    await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "Testimonial", entityId: parsed.data.id, summary: `Updated quote from ${data.name}.` });
  } else {
    const created = await prisma.testimonial.create({ data });
    await writeAudit({ actorId: session.user.id, action: "CREATE", entity: "Testimonial", entityId: created.id, summary: `Added quote from ${data.name}.` });
  }
  go("/admin/testimonials", "saved");
}

export async function deleteTestimonial(formData: FormData) {
  const session = await requirePermission("testimonials.delete");
  const id = str(formData, "id");
  await prisma.testimonial.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date(), published: false } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "Testimonial", entityId: id, summary: "Removed a testimonial." });
  go("/admin/testimonials", "deleted");
}

export async function savePlan(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("pricing.write");
  const parsed = parseForm(planSchema, {
    id: str(formData, "id") || undefined,
    name: str(formData, "name"),
    monthlyPriceCents: str(formData, "monthlyPriceCents"),
    description: str(formData, "description"),
    features: str(formData, "features"),
    highlighted: checked(formData, "highlighted"),
    active: checked(formData, "active"),
    sortOrder: str(formData, "sortOrder"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const data = {
    name: parsed.data.name,
    monthlyPriceCents: parsed.data.monthlyPriceCents,
    description: parsed.data.description,
    features: parsed.data.features,
    highlighted: parsed.data.highlighted,
    active: parsed.data.active,
    sortOrder: parsed.data.sortOrder,
  };
  if (parsed.data.id) {
    await prisma.pricingPlan.update({ where: { id: parsed.data.id }, data });
    await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "PricingPlan", entityId: parsed.data.id, summary: `Updated plan ${data.name}.` });
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit({ actorId: session.user.id, action: "CREATE", entity: "PricingPlan", entityId: created.id, summary: `Added plan ${data.name}.` });
  }
  go("/admin/pricing", "saved");
}

export async function deletePlan(formData: FormData) {
  const session = await requirePermission("pricing.delete");
  const id = str(formData, "id");
  await prisma.pricingPlan.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date(), active: false } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "PricingPlan", entityId: id, summary: "Removed a pricing plan." });
  go("/admin/pricing", "deleted");
}

export async function updateContact(formData: FormData) {
  const session = await requirePermission("contacts.write");
  const parsed = parseForm(contactUpdateSchema, { id: str(formData, "id"), status: str(formData, "status") });
  if (!parsed.data) go("/admin/contacts", "saved");
  await prisma.contactMessage.updateMany({ where: { id: parsed.data.id, deletedAt: null }, data: { status: parsed.data.status } });
  await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "ContactMessage", entityId: parsed.data.id, summary: `Set contact to ${parsed.data.status}.` });
  go("/admin/contacts", "saved");
}

export async function deleteContact(formData: FormData) {
  const session = await requirePermission("contacts.delete");
  const id = str(formData, "id");
  await prisma.contactMessage.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date() } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "ContactMessage", entityId: id, summary: "Removed a contact message." });
  go("/admin/contacts", "deleted");
}

export async function saveMedia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("media.write");
  const parsed = parseForm(mediaSchema, {
    id: str(formData, "id") || undefined,
    title: str(formData, "title"),
    fileName: str(formData, "fileName"),
    mimeType: str(formData, "mimeType"),
    sizeBytes: str(formData, "sizeBytes"),
    url: str(formData, "url"),
    alt: str(formData, "alt"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  if (rejectFullCard({ title: parsed.data.title, alt: parsed.data.alt, fileName: parsed.data.fileName })) {
    return { error: "Do not store a card number in a media record." };
  }
  const data = {
    title: parsed.data.title,
    fileName: parsed.data.fileName,
    mimeType: parsed.data.mimeType,
    sizeBytes: parsed.data.sizeBytes,
    url: parsed.data.url,
    alt: parsed.data.alt,
    uploadedById: session.user.id,
  };
  if (parsed.data.id) {
    await prisma.mediaAsset.update({
      where: { id: parsed.data.id },
      data: {
        title: data.title,
        fileName: data.fileName,
        mimeType: data.mimeType,
        sizeBytes: data.sizeBytes,
        url: data.url,
        alt: data.alt,
      },
    });
    await writeAudit({ actorId: session.user.id, action: "UPDATE", entity: "MediaAsset", entityId: parsed.data.id, summary: `Updated media ${data.title}.` });
  } else {
    const created = await prisma.mediaAsset.create({ data });
    await writeAudit({ actorId: session.user.id, action: "CREATE", entity: "MediaAsset", entityId: created.id, summary: `Added media ${data.title}.` });
  }
  go("/admin/media", "saved");
}

export async function deleteMedia(formData: FormData) {
  const session = await requirePermission("media.delete");
  const id = str(formData, "id");
  await prisma.mediaAsset.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date() } });
  await writeAudit({ actorId: session.user.id, action: "DELETE", entity: "MediaAsset", entityId: id, summary: "Removed a media record." });
  go("/admin/media", "deleted");
}

export async function createNotification(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("notifications.write");
  const parsed = parseForm(notificationSchema, {
    userId: str(formData, "userId"),
    title: str(formData, "title"),
    body: str(formData, "body"),
    href: str(formData, "href"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const user = await prisma.user.findFirst({ where: { id: parsed.data.userId, deletedAt: null } });
  if (!user) return { error: "Choose a person who still has an account." };
  const created = await prisma.notification.create({
    data: { userId: user.id, title: parsed.data.title, body: parsed.data.body, href: parsed.data.href, type: "STAFF" },
  });
  await writeAudit({ actorId: session.user.id, action: "CREATE", entity: "Notification", entityId: created.id, summary: `Notified ${user.email}.` });
  go("/admin/notifications", "created");
}

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requirePermission("settings.write");
  const parsed = parseForm(workspaceSettingsSchema, {
    checklistEnabled: checked(formData, "checklistEnabled"),
    supportEmail: str(formData, "supportEmail").toLowerCase(),
    deskNote: str(formData, "deskNote"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  await prisma.setting.upsert({
    where: { key: FLAG_CHECKLIST },
    update: { value: parsed.data.checklistEnabled ? "true" : "false" },
    create: { key: FLAG_CHECKLIST, value: parsed.data.checklistEnabled ? "true" : "false", label: "Write the three checklist rows" },
  });
  await prisma.setting.upsert({
    where: { key: "supportEmail" },
    update: { value: parsed.data.supportEmail },
    create: { key: "supportEmail", value: parsed.data.supportEmail, label: "Support email shown in the console" },
  });
  await prisma.setting.upsert({
    where: { key: "deskNote" },
    update: { value: parsed.data.deskNote },
    create: { key: "deskNote", value: parsed.data.deskNote, label: "Note shown on the desk" },
  });
  await writeAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "Setting",
    entityId: FLAG_CHECKLIST,
    summary: `Set checklistEnabled to ${parsed.data.checklistEnabled ? "true" : "false"}.`,
  });
  go("/admin/settings", "saved");
}
