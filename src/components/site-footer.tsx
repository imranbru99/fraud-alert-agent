import Link from "next/link";

const groups = [
  {
    title: "Desk",
    links: [
      { href: "/features", label: "How the desk works" },
      { href: "/steps", label: "Three checklist steps" },
      { href: "/channels", label: "Alert channels" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Hold Card",
    links: [
      { href: "/about", label: "About" },
      { href: "/blog", label: "Journal" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Notes",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/register", label: "Open a desk" },
      { href: "/server-error", label: "Server error" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-[3px] border-[#c1121f]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4">
        <div>
          <p className="text-xl font-semibold tracking-tight">Hold Card</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            A black-and-red log for a bank alert you already received. Record the merchant, the amount in cents, and the channel. Then mark the three response steps you completed with the bank.
          </p>
        </div>
        {groups.map((group) => (
          <div key={group.title}>
            <p className="text-sm font-semibold">{group.title}</p>
            <ul className="mt-3 grid gap-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-black px-4 py-4 text-center text-xs text-muted dark:border-[#ff3b30]">
        © {new Date().getFullYear()} Hold Card. A response log for the account holder. It does not call the bank, freeze a card, or file a dispute.
      </div>
    </footer>
  );
}
