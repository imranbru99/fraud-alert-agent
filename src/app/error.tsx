"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="content" className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Server error</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight text-ink">This page did not finish.</h1>
      <p className="mt-3 text-muted">
        Hold Card hit an unexpected error while rendering. The SQLite records are still on disk. Try the page again, or return home.
      </p>
      {error.digest ? <p className="mt-2 font-mono text-xs text-muted">Reference {error.digest}</p> : null}
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => reset()} className="bg-black px-4 py-2 text-sm font-semibold text-white border-b-[3px] border-[#c1121f]">
          Try again
        </button>
        <Link href="/" className="border border-black px-4 py-2 text-sm font-semibold text-ink">
          Go home
        </Link>
      </div>
    </main>
  );
}
