const DAY = 24 * 60 * 60 * 1000;

export function utcNoon(year: number, monthIndex: number, day: number) {
  return new Date(Date.UTC(year, monthIndex, day, 12, 0, 0));
}

export function todayUtc() {
  const now = new Date();
  return utcNoon(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY);
}

export function parseDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = utcNoon(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function toDateInput(date: Date | null | undefined) {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

export function formatDate(date: Date | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function formatDateTime(date: Date | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(date);
}
