import type { ActionState } from "@/lib/types";

type ParseIssue = { path: PropertyKey[]; message: string };

type SafeSchema<T> = {
  safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: { issues: ParseIssue[] } };
};

export function fieldErrorsFrom(issues: ParseIssue[]) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.length ? String(issue.path[0]) : "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export function parseForm<T>(schema: SafeSchema<T>, data: unknown): { data?: T; state?: ActionState } {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fieldErrors = fieldErrorsFrom(result.error.issues);
    return { state: { error: fieldErrors.form ?? "Check the highlighted fields.", fieldErrors } };
  }
  return { data: result.data };
}

export function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function checked(formData: FormData, key: string) {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}
