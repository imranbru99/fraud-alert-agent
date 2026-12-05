import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQ", description: "Plain answers about what Hold Card stores and what it refuses to do." };

const items = [
  {
    q: "Does Hold Card talk to my bank?",
    a: "No. You type the alert you already received. The checklist is a record of calls and requests you make yourself.",
  },
  {
    q: "Can I store the full card number?",
    a: "No. The last-four field accepts four digits or stays blank. Longer digit runs in the other fields are rejected.",
  },
  {
    q: "What does ALERT_OPEN do?",
    a: "It creates the three checklist rows for one alert when checklistEnabled is on. If the flag is off, the job fails and can be retried after an admin turns the flag on.",
  },
  {
    q: "Can staff delete my account?",
    a: "No. Deleting a user requires users.delete, which only the admin role has. Editing roles requires roles.write, which staff also lack.",
  },
  {
    q: "Is this advice on fraud?",
    a: "No. The desk helps the account holder respond to an alert. It does not describe how to commit fraud, take a card, or bypass a bank.",
  },
];

export default function FaqPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">FAQ</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">Short answers.</h1>
      <dl className="mt-8 grid gap-6">
        {items.map((item) => (
          <div key={item.q} className="border-t-[3px] border-[#c1121f] pt-4">
            <dt className="text-xl font-semibold">{item.q}</dt>
            <dd className="mt-2 text-sm leading-6 text-muted">{item.a}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
