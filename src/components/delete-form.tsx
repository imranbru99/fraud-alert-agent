"use client";

import { buttonDanger } from "@/lib/styles";

export function DeleteForm({
  action,
  id,
  label = "Delete",
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("Remove this record from the desk?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={buttonDanger}>
        {label}
      </button>
    </form>
  );
}
