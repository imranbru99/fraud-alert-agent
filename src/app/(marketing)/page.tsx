import Link from "next/link";
import { Disclaimer } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatCents } from "@/lib/site";
import { buttonClass, buttonSecondary, cardClass } from "@/lib/styles";

export default async function HomePage() {
  const [plans, quotes] = await Promise.all([
    prisma.pricingPlan.findMany({ where: { active: true, deletedAt: null }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true, deletedAt: null }, orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);
  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.15fr_0.85fr] md:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#c1121f]">Black and red line</p>
          <h1 className="mt-3 text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">Log the bank alert. Mark the three steps you already took.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            Hold Card is a desk for the account holder. You write down the merchant, the amount in cents, and the channel the bank used. A checklist records whether you called the bank, froze the card, and opened a dispute.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register" className={buttonClass}>
              Open a desk
            </Link>
            <Link href="/steps" className={buttonSecondary}>
              See the three steps
            </Link>
          </div>
        </div>
        <aside className={`${cardClass} bg-black text-white`}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ff6b63]">Sample row</p>
          <h2 className="mt-3 text-3xl font-semibold">Harbor Market</h2>
          <p className="mt-1 font-mono text-2xl text-[#ff6b63]">$86.40</p>
          <dl className="mt-5 grid gap-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-[#ff3b30] pb-2">
              <dt className="text-neutral-300">Channel</dt>
              <dd>Text message</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#ff3b30] pb-2">
              <dt className="text-neutral-300">Called the bank</dt>
              <dd>Done</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#ff3b30] pb-2">
              <dt className="text-neutral-300">Card frozen</dt>
              <dd>Done</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-neutral-300">Dispute opened</dt>
              <dd>Done</dd>
            </div>
          </dl>
        </aside>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-8 md:grid-cols-3">
        {[
          ["Merchant and cents", "The charge name and the amount, stored as cents so 86.40 dollars stays 8640."],
          ["Channel", "Text, email, bank app, phone, letter, or push. This is how the bank already contacted you."],
          ["Three checks", "Called the bank, card frozen, dispute opened. You mark them after you do the work with the bank."],
        ].map(([title, body]) => (
          <article key={title} className={cardClass}>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8">
        <Disclaimer />
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-8 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? `${cardClass} bg-black text-white` : cardClass}>
            <h2 className="text-2xl font-semibold">{plan.name}</h2>
            <p className="mt-2 font-mono text-3xl">{formatCents(plan.monthlyPriceCents)}</p>
            <p className="mt-2 text-sm leading-6 opacity-80">{plan.description}</p>
          </article>
        ))}
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-3">
        {quotes.map((quote) => (
          <blockquote key={quote.id} className={cardClass}>
            <p className="text-sm leading-6">{quote.quote}</p>
            <footer className="mt-4 text-sm text-muted">
              {quote.name} · {quote.roleTitle}
            </footer>
          </blockquote>
        ))}
      </section>
    </div>
  );
}
