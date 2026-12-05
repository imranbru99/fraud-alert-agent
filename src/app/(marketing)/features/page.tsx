import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/lib/styles";

export const metadata: Metadata = { title: "How the desk works", description: "Log an alert, wait for ALERT_OPEN, then mark the checklist." };

const steps = [
  {
    title: "Write the alert you already have",
    body: "Merchant, amount in cents, channel, bank name, a card nickname, and the reference the bank printed. Last four digits are optional. A full card number is refused.",
  },
  {
    title: "ALERT_OPEN writes three rows",
    body: "Saving an alert queues a job named ALERT_OPEN. When checklistEnabled is on, that job creates Called the bank, Card frozen, and Dispute opened. It does not perform those steps.",
  },
  {
    title: "Mark what you finished with the bank",
    body: "Each row is a checkbox you control. When all three are done, the alert status becomes closed and an in-app note is written if notices are on.",
  },
  {
    title: "Export the log",
    body: "CSV downloads cover alerts, checklist rows, and people. Formula-looking cells are prefixed so a spreadsheet does not treat them as commands.",
  },
];

export default function FeaturesPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Desk</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">Four moves, then the row is closed.</h1>
      <ol className="mt-8 grid gap-4">
        {steps.map((step, index) => (
          <li key={step.title} className="border border-black border-t-[3px] border-t-[#c1121f] bg-surface p-5 dark:border-[#ff3b30]">
            <p className="font-mono text-sm text-[#c1121f]">0{index + 1}</p>
            <h2 className="mt-1 text-2xl font-semibold">{step.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
      <Link href="/register" className={`${buttonClass} mt-8`}>
        Open a desk
      </Link>
    </article>
  );
}
