import type { Metadata } from "next";
import { BoundForm } from "@/components/bound-form";
import { Field, SelectField, TextArea } from "@/components/fields";
import { Flash } from "@/components/ui";
import { CONTACT_TOPICS } from "@/lib/constants";
import { one } from "@/lib/query";
import { sendContact } from "@/server/public";

export const metadata: Metadata = { title: "Contact", description: "Send a note to the Hold Card desk. It stays in SQLite." };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const query = await searchParams;
  return (
    <article className="mx-auto max-w-xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Contact</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">Write the desk.</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Messages are stored in this install. Hold Card does not email a reply. For the maintainer, use me@imrandev.bd.
      </p>
      <div className="mt-6">
        <Flash notice={one(query.notice)} />
      </div>
      <BoundForm action={sendContact} className="mt-6 grid gap-4" submitLabel="Send message">
        <Field label="Name" name="name" required />
        <Field label="Email" name="email" type="email" required />
        <SelectField label="Topic" name="topic" defaultValue={CONTACT_TOPICS[0]}>
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </SelectField>
        <TextArea label="Message" name="body" required />
      </BoundForm>
    </article>
  );
}
