import type { Metadata } from "next";
import { Disclaimer } from "@/components/ui";

export const metadata: Metadata = {
  title: "About",
  description: "Hold Card is a response log for a bank alert the account holder already received.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">About</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">A desk for the person who holds the card.</h1>
      <div className="prose-desk mt-6 text-muted">
        <p>
          A bank alert arrives as a text, an email, a push, a letter, or a call. The useful record is short: which merchant, how many cents, and which channel. After that, the account holder usually has three conversations with the bank: the call, the freeze, and the dispute.
        </p>
        <p>
          Hold Card stores that record on this machine, in SQLite. It does not sign in to a bank. It does not dial a number. It does not lock a card. It does not submit a dispute. Those actions stay with the bank that already contacted you.
        </p>
        <h2>What the red line means</h2>
        <p>
          The interface is black type and a red rule. The rule is a visual hold, not a claim that a card is frozen. A checklist row turns done only when you mark it.
        </p>
        <h2>Who it is for</h2>
        <p>
          One person can keep a personal desk. Staff can review alerts in the console. Staff cannot edit roles or delete accounts. Those two actions stay with an admin.
        </p>
      </div>
      <div className="mt-8">
        <Disclaimer />
      </div>
    </article>
  );
}
