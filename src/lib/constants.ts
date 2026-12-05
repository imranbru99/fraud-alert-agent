export const ALERT_CHANNELS = ["SMS", "EMAIL", "BANK_APP", "PHONE", "LETTER", "PUSH"] as const;
export const ALERT_STATUSES = ["LOGGED", "IN_PROGRESS", "CLOSED"] as const;
export const CONTACT_STATUSES = ["NEW", "READ", "ARCHIVED"] as const;
export const CHECKLIST_CODES = ["CALLED_BANK", "CARD_FROZEN", "DISPUTE_OPENED"] as const;

export const CONTACT_TOPICS = [
  "How the desk works",
  "Response checklist",
  "Privacy of this app",
  "Something else",
] as const;

export const CHECKLIST_COPY: Record<(typeof CHECKLIST_CODES)[number], { title: string; detail: string }> = {
  CALLED_BANK: {
    title: "Called the bank",
    detail: "You placed the call on the number printed on the card or inside the bank app. Hold Card does not dial.",
  },
  CARD_FROZEN: {
    title: "Card frozen",
    detail: "The bank froze or locked the card after you asked. Hold Card cannot freeze a card.",
  },
  DISPUTE_OPENED: {
    title: "Dispute opened",
    detail: "You opened the bank dispute for the charge they already flagged. Hold Card does not file it.",
  },
};

export const JOB_ALERT_OPEN = "ALERT_OPEN";
export const FLAG_CHECKLIST = "checklistEnabled";

export const SITE_NAME = "Hold Card";
export const SITE_DESCRIPTION =
  "A personal log for a bank alert you already received: merchant, amount, channel, and a three-step response checklist.";
