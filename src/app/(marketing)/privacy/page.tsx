import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy", description: "What Hold Card stores on this machine." };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Privacy</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">What stays on this machine.</h1>
      <div className="prose-desk text-muted">
        <p>
          Hold Card keeps accounts, alerts, checklist rows, notifications, audit lines, and contact messages in a SQLite file next to the app. Passwords are hashed with bcrypt. The session cookie is httpOnly.
        </p>
        <h2>Card data</h2>
        <p>
          Store a nickname and, if you want, the last four digits. Do not enter the full card number, a PIN, a one-time code, or a photo of the card. The form rejects a long run of digits.
        </p>
        <h2>Who can see a row</h2>
        <p>
          A personal desk sees its own alerts. Staff with the console can review alerts to help the account holder keep the log straight. Staff cannot delete users or edit roles. CSV export of people requires users.read.
        </p>
        <h2>Contact</h2>
        <p>Questions about this project: Imran Ahmed, me@imrandev.bd.</p>
      </div>
    </article>
  );
}
