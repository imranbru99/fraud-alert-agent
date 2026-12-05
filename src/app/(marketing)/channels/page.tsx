import type { Metadata } from "next";
import { ALERT_CHANNELS } from "@/lib/constants";
import { labelize } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Channels",
  description: "The channel field records how the bank already contacted you.",
};

const notes: Record<(typeof ALERT_CHANNELS)[number], string> = {
  SMS: "A text the bank already sent to the phone on the account. Hold Card does not send texts.",
  EMAIL: "A message already in your inbox from the bank domain you recognize. Hold Card does not send email.",
  BANK_APP: "A notice you saw after signing in to the bank yourself. Hold Card has no bank login.",
  PHONE: "A call you received, or a call you placed back on the number printed on the card.",
  LETTER: "A postal notice. Record the date on the letter. Do not scan an image of the card.",
  PUSH: "A phone notification from the bank app you already installed.",
};

export default function ChannelsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Channels</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">How the bank already reached you.</h1>
      <p className="mt-4 leading-7 text-muted">
        Channel is a label on the alert, not a delivery system. Pick the path the bank used. Logging it does not contact anyone.
      </p>
      <ul className="mt-8 grid gap-3">
        {ALERT_CHANNELS.map((channel) => (
          <li key={channel} className="grid gap-1 border border-black bg-surface p-4 dark:border-[#ff3b30] sm:grid-cols-[160px_1fr]">
            <p className="font-semibold">{labelize(channel)}</p>
            <p className="text-sm leading-6 text-muted">{notes[channel]}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}
