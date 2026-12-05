import Link from "next/link";
import { Brand } from "@/components/brand";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClass, buttonSecondary } from "@/lib/styles";

const links = [
  { href: "/features", label: "Desk" },
  { href: "/steps", label: "Checklist" },
  { href: "/channels", label: "Channels" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Journal" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-black bg-background/95 backdrop-blur dark:border-[#ff3b30]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Brand />
        <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-muted hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className={`${buttonSecondary} hidden sm:inline-flex`}>
            Sign in
          </Link>
          <Link href="/register" className={`${buttonClass} hidden sm:inline-flex`}>
            Open a desk
          </Link>
          <MobileNav links={[...links, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }, { href: "/login", label: "Sign in" }, { href: "/register", label: "Open a desk" }]} />
        </div>
      </div>
    </header>
  );
}
