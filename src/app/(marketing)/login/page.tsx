import type { Metadata } from "next";
import Link from "next/link";
import { BoundForm } from "@/components/bound-form";
import { Field } from "@/components/fields";
import { one } from "@/lib/query";
import { safeNext } from "@/lib/site";
import { login } from "@/server/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = safeNext(one(query.next));
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-5xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-3 text-sm leading-6 text-muted">Use the desk account for this Hold Card install. Demo passwords are listed in the README.</p>
      <BoundForm action={login} className="mt-6 grid gap-4" submitLabel="Sign in">
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      </BoundForm>
      <p className="mt-4 text-sm text-muted">
        New here? <Link href="/register" className="font-semibold text-[#c1121f]">Open a desk</Link>
      </p>
    </div>
  );
}
