import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, buttonSecondary } from "@/lib/styles";

export const metadata: Metadata = { title: "Forbidden", robots: { index: false, follow: false } };

export default function ForbiddenPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col justify-center px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">403</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">That screen is closed.</h1>
      <p className="mt-3 text-muted">The signed-in role does not include this permission. Staff can use the console. Staff cannot edit roles or delete people.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/dashboard" className={buttonClass}>
          Back to the desk
        </Link>
        <Link href="/" className={buttonSecondary}>
          Home
        </Link>
      </div>
    </div>
  );
}
