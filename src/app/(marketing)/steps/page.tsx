import type { Metadata } from "next";
import { CHECKLIST_CODES, CHECKLIST_COPY } from "@/lib/constants";
import { Disclaimer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Checklist",
  description: "The three response steps Hold Card records after a bank alert.",
};

export default function StepsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Checklist</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">Three rows. You complete them with the bank.</h1>
      <p className="mt-4 text-lg leading-8 text-muted">
        The codes are fixed: CALLED_BANK, CARD_FROZEN, and DISPUTE_OPENED. The job ALERT_OPEN creates one row for each code. Marking a row done means you already did that step. It does not start the step.
      </p>
      <ol className="mt-8 grid gap-4">
        {CHECKLIST_CODES.map((code) => (
          <li key={code} className="border border-black bg-surface p-5 dark:border-[#ff3b30]">
            <p className="font-mono text-xs text-[#c1121f]">{code}</p>
            <h2 className="mt-1 text-2xl font-semibold">{CHECKLIST_COPY[code].title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{CHECKLIST_COPY[code].detail}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <Disclaimer>
          Use the phone number on your card or inside the bank app. Hold Card will not supply a script, a bypass, or a way to move money. If you did not receive an alert, do not invent one here.
        </Disclaimer>
      </div>
    </article>
  );
}
