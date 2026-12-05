"use client";

import Link from "next/link";

export function MobileNav({ links }: { links: { href: string; label: string }[] }) {
  return (
    <details className="relative md:hidden">
      <summary className="cursor-pointer list-none border border-black bg-white px-3 py-1.5 text-sm font-medium dark:border-[#ff3b30] dark:bg-black dark:text-white">
        Menu
      </summary>
      <div className="absolute right-0 z-40 mt-2 grid w-56 gap-1 border border-black bg-surface p-2 dark:border-[#ff3b30]">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="px-3 py-2 text-sm text-ink hover:bg-background">
            {link.label}
          </Link>
        ))}
      </div>
    </details>
  );
}
