import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCents } from "@/lib/site";
import { buttonClass, cardClass } from "@/lib/styles";

export const metadata: Metadata = { title: "Pricing", description: "Hold Card plans for a personal desk and a staff console." };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({
    where: { active: true, deletedAt: null },
    orderBy: { sortOrder: "asc" },
  });
  return (
    <article className="mx-auto max-w-6xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c1121f]">Pricing</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight">A local desk, priced in cents.</h1>
      <p className="mt-4 max-w-2xl text-muted">Amounts are monthly and stored as cents. This install runs on your machine. Paying a plan here is a catalog, not a checkout.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? `${cardClass} bg-black text-white` : cardClass}>
            <h2 className="text-2xl font-semibold">{plan.name}</h2>
            <p className="mt-2 font-mono text-4xl">{formatCents(plan.monthlyPriceCents)}<span className="text-base"> / mo</span></p>
            <p className="mt-3 text-sm leading-6 opacity-80">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature} className="border-t border-current/20 pt-2">{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <Link href="/register" className={`${buttonClass} mt-8`}>
        Open a desk
      </Link>
    </article>
  );
}
