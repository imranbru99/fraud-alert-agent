"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideNav({ links, label }: { links: { href: string; label: string }[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex gap-2 overflow-x-auto md:flex-col">
      {links.map((link) => {
        const active =
          link.href === "/admin" || link.href === "/dashboard"
            ? pathname === link.href
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap px-3 py-2 text-sm ${active ? "bg-black text-white border-b-[3px] border-[#c1121f]" : "text-muted hover:bg-surface hover:text-ink"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
