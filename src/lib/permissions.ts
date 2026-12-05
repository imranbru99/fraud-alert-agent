export const PERMISSIONS = [
  { key: "admin.access", description: "Open the staff console" },
  { key: "dashboard.view", description: "View the personal alert dashboard" },
  { key: "alerts.read", description: "View bank alerts" },
  { key: "alerts.write", description: "Log and edit bank alerts" },
  { key: "alerts.delete", description: "Remove bank alerts" },
  { key: "checklist.read", description: "View response checklist rows" },
  { key: "checklist.write", description: "Mark checklist rows done or open" },
  { key: "profile.write", description: "Update the signed-in profile" },
  { key: "notifications.read", description: "View notifications" },
  { key: "notifications.write", description: "Create notifications" },
  { key: "users.read", description: "View user accounts" },
  { key: "users.write", description: "Create and edit user accounts" },
  { key: "users.delete", description: "Delete user accounts" },
  { key: "roles.read", description: "View roles and permissions" },
  { key: "roles.write", description: "Create and edit roles and permissions" },
  { key: "blog.read", description: "View all journal posts" },
  { key: "blog.write", description: "Publish and edit journal posts" },
  { key: "blog.delete", description: "Delete journal posts" },
  { key: "testimonials.read", description: "View testimonials" },
  { key: "testimonials.write", description: "Edit testimonials" },
  { key: "testimonials.delete", description: "Delete testimonials" },
  { key: "pricing.read", description: "View pricing plans" },
  { key: "pricing.write", description: "Edit pricing plans" },
  { key: "pricing.delete", description: "Delete pricing plans" },
  { key: "contacts.read", description: "View contact messages" },
  { key: "contacts.write", description: "Update contact messages" },
  { key: "contacts.delete", description: "Delete contact messages" },
  { key: "media.read", description: "View media records" },
  { key: "media.write", description: "Add and edit media records" },
  { key: "media.delete", description: "Delete media records" },
  { key: "settings.read", description: "View settings" },
  { key: "settings.write", description: "Change settings and the checklistEnabled flag" },
  { key: "audit.read", description: "View the audit log" },
  { key: "jobs.read", description: "View the job queue" },
  { key: "jobs.run", description: "Run and retry queued jobs" },
  { key: "export.read", description: "Download CSV exports" },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const USER_PERMISSIONS: PermissionKey[] = [
  "dashboard.view",
  "alerts.read",
  "alerts.write",
  "alerts.delete",
  "checklist.read",
  "checklist.write",
  "profile.write",
  "notifications.read",
  "export.read",
];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export function can(permissions: string[], key: string) {
  return permissions.includes(key);
}
