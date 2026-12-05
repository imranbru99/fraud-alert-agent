const LABELS: Record<string, string> = {
  SMS: "Text message",
  EMAIL: "Email",
  BANK_APP: "Bank app",
  PHONE: "Phone call",
  LETTER: "Letter",
  PUSH: "Push notice",
  LOGGED: "Logged",
  IN_PROGRESS: "In progress",
  CLOSED: "Closed",
  CALLED_BANK: "Called the bank",
  CARD_FROZEN: "Card frozen",
  DISPUTE_OPENED: "Dispute opened",
  NEW: "New",
  READ: "Read",
  ARCHIVED: "Archived",
  PENDING: "Pending",
  RUNNING: "Running",
  COMPLETED: "Completed",
  FAILED: "Failed",
  CREATE: "Create",
  UPDATE: "Update",
  DELETE: "Delete",
};

export function labelize(value: string) {
  return LABELS[value] ?? value.replaceAll("_", " ").toLowerCase().replace(/^\w/, (char) => char.toUpperCase());
}

export function badgeClass(value: string) {
  if (["CLOSED", "COMPLETED", "READ", "CARD_FROZEN"].includes(value)) return "bg-black text-white";
  if (["FAILED", "DISPUTE_OPENED"].includes(value)) return "bg-[#c1121f] text-white";
  if (["IN_PROGRESS", "PENDING", "RUNNING", "NEW", "CALLED_BANK", "LOGGED"].includes(value)) return "bg-[#fde8e8] text-[#7f1d1d]";
  return "bg-neutral-100 text-neutral-700";
}
