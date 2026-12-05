import Link from "next/link";
import { Brand } from "@/components/brand";
import { SideNav } from "@/components/side-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonSecondary } from "@/lib/styles";
import { requirePermission } from "@/lib/session";
import { logout } from "@/server/auth";

const links = [
  { href: "/admin", label: "Overview", permission: "admin.access" },
  { href: "/admin/alerts", label: "Alerts", permission: "alerts.read" },
  { href: "/admin/checklist", label: "Checklist", permission: "checklist.read" },
  { href: "/admin/users", label: "People", permission: "users.read" },
  { href: "/admin/roles", label: "Roles", permission: "roles.read" },
  { href: "/admin/blog", label: "Journal", permission: "blog.read" },
  { href: "/admin/testimonials", label: "Stories", permission: "testimonials.read" },
  { href: "/admin/pricing", label: "Pricing", permission: "pricing.read" },
  { href: "/admin/contacts", label: "Contact", permission: "contacts.read" },
  { href: "/admin/media", label: "Media", permission: "media.read" },
  { href: "/admin/notifications", label: "Notifications", permission: "notifications.read" },
  { href: "/admin/settings", label: "Settings", permission: "settings.read" },
  { href: "/admin/audit", label: "Audit", permission: "audit.read" },
  { href: "/admin/jobs", label: "Jobs", permission: "jobs.read" },
  { href: "/admin/export", label: "CSV", permission: "export.read" },
];

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePermission("admin.access");
  const visible = links.filter((link) => session.permissions.includes(link.permission));
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
      <aside className="md:sticky md:top-4 md:self-start">
        <Brand href="/admin" />
        <div className="mt-4">
          <SideNav links={visible} label="Admin" />
        </div>
      </aside>
      <div className="grid min-w-0 gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {session.roles.join(", ")} · {session.user.name}
          </p>
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className={buttonSecondary}>
              My desk
            </Link>
            <ThemeToggle />
            <form action={logout}>
              <button className={buttonSecondary} type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <main id="content">{children}</main>
      </div>
    </div>
  );
}
