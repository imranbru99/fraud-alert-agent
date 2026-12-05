import Link from "next/link";
import { Brand } from "@/components/brand";
import { buttonClass, buttonSecondary } from "@/lib/styles";

export default function NotFound() {
  return (
    <main id="content" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-16">
      <Brand />
      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">404</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">That page is not on the desk.</h1>
      <p className="mt-3 text-muted">The address does not match a public page, an alert, or a console screen.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={buttonClass}>
          Go home
        </Link>
        <Link href="/dashboard" className={buttonSecondary}>
          Open the desk
        </Link>
      </div>
    </main>
  );
}
