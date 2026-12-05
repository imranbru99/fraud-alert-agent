import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms", description: "Hold Card is a response log, not a bank and not fraud instruction." };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Terms</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">A log, not a bank.</h1>
      <div className="prose-desk text-muted">
        <p>
          Hold Card helps you remember an alert you already received and the three follow-ups you handle with your bank. It is not a bank, not a card issuer, and not a dispute service.
        </p>
        <h2>Your entries</h2>
        <p>
          You are responsible for the merchant, amount, and notes you type. Mark a checklist row only after you have done that step with the bank. A checked row is your statement, not a confirmation from the bank.
        </p>
        <h2>Out of scope</h2>
        <p>
          Do not use this desk to plan card theft, unauthorized charges, or a way around a bank control. The product will not provide those instructions. If an alert looks wrong, use the number on the card.
        </p>
        <h2>Local data</h2>
        <p>This install stores data in SQLite on the computer running it. Keep that file as private as the alerts inside it.</p>
      </div>
    </article>
  );
}
