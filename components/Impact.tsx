"use client";
import Reveal from "./Reveal";

const items = [
  {
    metric: "AED 2M",
    title: "VAT refund recovered",
    desc: "Structured and secured a long-outstanding VAT refund that had stalled internally for months.",
  },
  {
    metric: "USD 350M",
    title: "Division budgeting owned",
    desc: "Built and finalised annual budgets and forecasts for a large telecom division, aligned with every stakeholder.",
  },
  {
    metric: "Manual → Auto",
    title: "Processes automated",
    desc: "Replaced manually managed finance functions with automated pipelines, improving accuracy and control.",
  },
];

export default function Impact() {
  return (
    <section id="work" className="relative mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <div className="max-w-2xl">
          <span className="text-sm font-medium uppercase tracking-widest text-brand-400">
            Track record
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Outcomes, not deliverables
          </h2>
          <p className="mt-4 text-white/60">
            A sample of the work our founders have led across telecom, advisory,
            and high-growth businesses.
          </p>
        </div>
      </Reveal>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {items.map((it, i) => (
          <Reveal key={it.title} delay={i * 0.08}>
            <div className="card-glow glass h-full rounded-2xl p-7">
              <div className="text-3xl font-bold gradient-text">{it.metric}</div>
              <h3 className="mt-3 text-lg font-semibold">{it.title}</h3>
              <p className="mt-2 text-sm text-white/60">{it.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
