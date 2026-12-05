import { z } from "zod";
import { ALERT_CHANNELS, ALERT_STATUSES, CONTACT_STATUSES, CONTACT_TOPICS } from "@/lib/constants";

const email = z.email("Enter a valid email address").max(160);
const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .regex(/[A-Za-z]/, "Include a letter")
  .regex(/[0-9]/, "Include a number");
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date");
const lastFour = z.string().regex(/^$|^\d{4}$/, "Use four digits or leave the field blank");
const city = z.string().trim().min(2, "Enter a city").max(80);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
  next: z.string(),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email,
  password,
  city,
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email,
  city,
  password: z.string().trim(),
});

export const settingsSchema = z.object({
  notifyInApp: z.boolean(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email,
  topic: z.enum(CONTACT_TOPICS, "Choose a topic"),
  body: z.string().trim().min(12, "Write a short message").max(4000),
});

const alertFields = {
  merchant: z.string().trim().min(2, "Enter the merchant on the alert").max(140),
  amountCents: z.coerce.number().int().min(1, "Enter the amount in cents").max(100_000_000, "Amount is too large"),
  channel: z.enum(ALERT_CHANNELS, "Choose how the bank reached you"),
  receivedOn: day,
  bankName: z.string().trim().min(2, "Enter the bank name from the alert").max(120),
  cardLabel: z.string().trim().min(2, "Name the card, such as everyday debit").max(80),
  lastFour,
  referenceCode: z.string().trim().max(40),
  notes: z.string().trim().max(2000),
};

export const alertCreateSchema = z.object(alertFields);

export const alertEditSchema = z.object({
  id: z.string().min(1),
  ...alertFields,
  status: z.enum(ALERT_STATUSES, "Choose a status"),
});

export const adminAlertSchema = z.object({
  id: z.string().optional(),
  userId: z.string().min(1, "Choose an account"),
  ...alertFields,
  status: z.enum(ALERT_STATUSES, "Choose a status"),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
  city,
  roleId: z.string().optional(),
});

export const userUpdateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(80),
  city,
  roleId: z.string().optional(),
  notifyInApp: z.boolean(),
});

export const roleSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(40).regex(/^[A-Z][A-Z0-9_]*$/, "Use uppercase letters, numbers, and underscores"),
  description: z.string().trim().min(4).max(240),
});

export const postSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(4).max(160),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  excerpt: z.string().trim().min(12).max(300),
  content: z.string().trim().min(40).max(20000),
  published: z.boolean(),
});

export const testimonialSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  roleTitle: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(12).max(600),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const planSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  monthlyPriceCents: z.coerce.number().int().min(0).max(1_000_000),
  description: z.string().trim().min(8).max(400),
  features: z.string().trim().min(4).max(2000),
  highlighted: z.boolean(),
  active: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const contactUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(CONTACT_STATUSES, "Choose a status"),
});

export const mediaSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(140),
  fileName: z.string().trim().min(1).max(180),
  mimeType: z.string().trim().min(3).max(80),
  sizeBytes: z.coerce.number().int().min(0).max(50_000_000),
  url: z.string().trim().min(1).max(300),
  alt: z.string().trim().max(240),
});

export const notificationSchema = z.object({
  userId: z.string().min(1, "Choose a person"),
  title: z.string().trim().min(2).max(140),
  body: z.string().trim().min(2).max(2000),
  href: z.string().trim().max(300),
});

export const workspaceSettingsSchema = z.object({
  checklistEnabled: z.boolean(),
  supportEmail: email,
  deskNote: z.string().trim().max(500),
});
