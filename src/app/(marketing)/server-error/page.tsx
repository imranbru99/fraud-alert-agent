import type { Metadata } from "next";
import Link from "next/link";
import { TriggerErrorBoundary } from "@/components/boom";
import { buttonClass } from "@/lib/styles";

export const metadata: Metadata = { title: "Server error", robots: { index: false, follow: false } };

export default function ServerErrorPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Server error</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">The desk stopped on this page.</h1>
      <p className="mt-3 leading-7 text-muted">
        This route is the designed stop when a screen cannot finish. Unexpected render failures use the same idea, with a retry button, from the application error boundary. There is no /500 route.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className={buttonClass}>
          Home
        </Link>
        <TriggerErrorBoundary />
      </div>
    </div>
  );
}
