"use client";
import Reveal from "./Reveal";

const founders = [
  {
    name: "Vishal Khandelwal",
    role: "Product & Operations",
    initials: "VK",
    bio: "Supply-chain operator turned product builder. Designs the systems and automations that make delivery run — from data pipelines to day-to-day ops.",
    tags: ["Product", "Operations", "Automation"],
  },
  {
    name: "Samridh Jain",
    role: "Finance & FP&A",
    initials: "SJ",
    bio: "Chartered Accountant and CFA Level III candidate with 5+ years in FP&A, valuation, and transaction advisory across Dubai and India.",
    tags: ["CA", "CFA L3 Candidate", "FP&A", "Valuation"],
  },
];

export default function Team() {
  return (
    <section id="team" className="relative border-t border-white/5 bg-panel/40 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="max-w-2xl">
            <span className="text-sm font-medium uppercase tracking-widest text-brand-400">
              Who you work with
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Founder-led, senior by default
            </h2>
            <p className="mt-4 text-white/60">
              You don't get handed to a junior. The people who scope your project
              are the people who build it.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {founders.map((f, i) => (
            <Reveal key={f.name} delay={i * 0.1}>
              <div className="card-glow glass flex h-full gap-5 rounded-2xl p-7">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-violetx text-lg font-bold">
                  {f.initials}
                </div>
                <div>
                  <h3 className="text-xl font-semibold">{f.name}</h3>
                  <div className="text-sm text-brand-400">{f.role}</div>
                  <p className="mt-3 text-sm text-white/65">{f.bio}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {f.tags.map((t) => (
                      <span key={t} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/70">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
