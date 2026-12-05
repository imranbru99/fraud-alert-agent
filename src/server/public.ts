"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, str } from "@/lib/form";
import { getSession } from "@/lib/session";
import type { ActionState } from "@/lib/types";
import { contactSchema } from "@/lib/validators";

export async function sendContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(contactSchema, {
    name: str(formData, "name"),
    email: str(formData, "email").toLowerCase(),
    topic: str(formData, "topic"),
    body: str(formData, "body"),
  });
  if (!parsed.data) return parsed.state ?? { error: "Check the form and try again." };
  const session = await getSession();
  await prisma.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      topic: parsed.data.topic,
      body: parsed.data.body,
      userId: session?.user.id,
    },
  });
  redirect("/contact?notice=contact");
}
