import { Brand } from "@/components/brand";
import { SideNav } from "@/components/side-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonSecondary } from "@/lib/styles";
import { requireUser } from "@/lib/session";
import { logout } from "@/server/auth";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/alerts", label: "Alerts" },
  { href: "/checklist", label: "Checklist" },
  { href: "/notifications", label: "Notifications" },
  { href: "/activity", label: "Activity" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
];

export const metadata = { robots: { index: false, follow: false } };

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser();
  const nav = session.permissions.includes("admin.access") ? [...links, { href: "/admin", label: "Admin" }] : links;
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
      <aside className="md:sticky md:top-4 md:self-start">
        <Brand href="/dashboard" />
        <div className="mt-4">
          <SideNav links={nav} label="Desk" />
        </div>
      </aside>
      <div className="grid min-w-0 gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Signed in as <span className="font-medium text-ink">{session.user.name}</span>
            {session.user.city ? ` · ${session.user.city}` : ""}
          </p>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={logout}>
              <button type="submit" className={buttonSecondary}>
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
