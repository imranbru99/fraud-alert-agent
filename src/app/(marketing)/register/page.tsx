import type { Metadata } from "next";
import Link from "next/link";
import { BoundForm } from "@/components/bound-form";
import { Field } from "@/components/fields";
import { register } from "@/server/auth";

export const metadata: Metadata = { title: "Open a desk", robots: { index: false, follow: false } };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-5xl font-semibold tracking-tight">Open a desk</h1>
      <p className="mt-3 text-sm leading-6 text-muted">The new account is a USER. It can log alerts and mark the checklist. It cannot open the console.</p>
      <BoundForm action={register} className="mt-6 grid gap-4" submitLabel="Create account">
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="City" name="city" required />
        <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters, with a letter and a number." />
      </BoundForm>
      <p className="mt-4 text-sm text-muted">
        Already have a desk? <Link href="/login" className="font-semibold text-[#c1121f]">Sign in</Link>
      </p>
    </div>
  );
}
