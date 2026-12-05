import { buttonClass, buttonSecondary } from "@/lib/styles";
import { toggleChecklist } from "@/server/desk";

export function CheckToggle({
  itemId,
  done,
  disabled,
  scope,
}: {
  itemId: string;
  done: boolean;
  disabled?: boolean;
  scope?: "admin" | "desk";
}) {
  if (disabled) return <span className="text-sm text-muted">checklistEnabled is off</span>;
  return (
    <form action={toggleChecklist}>
      <input type="hidden" name="id" value={itemId} />
      <input type="hidden" name="done" value={done ? "0" : "1"} />
      {scope ? <input type="hidden" name="scope" value={scope} /> : null}
      <button className={done ? buttonSecondary : buttonClass} type="submit">
        {done ? "Mark open" : "Mark done"}
      </button>
    </form>
  );
}
