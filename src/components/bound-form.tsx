"use client";

import { useActionState } from "react";
import { FieldErrorProvider } from "@/components/fields";
import type { ActionState } from "@/lib/types";

export function BoundForm({
  action,
  children,
  className,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {} as ActionState);
  return (
    <form action={formAction} className={className}>
      <FieldErrorProvider errors={state.fieldErrors}>
        {state.error ? (
          <p role="alert" className="border border-[#c1121f] bg-[#fde8e8] px-3 py-2 text-sm text-[#7f1d1d] md:col-span-2">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p role="status" className="border border-black bg-white px-3 py-2 text-sm md:col-span-2">
            {state.success}
          </p>
        ) : null}
        {children}
        <div className="md:col-span-2">
          <button type="submit" disabled={pending} className="inline-flex items-center justify-center bg-black px-4 py-2 text-sm font-semibold text-white border-b-[3px] border-[#c1121f] disabled:opacity-60">
            {pending ? "Saving…" : submitLabel}
          </button>
        </div>
      </FieldErrorProvider>
    </form>
  );
}
