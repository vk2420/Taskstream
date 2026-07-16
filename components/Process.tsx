"use client";
import Reveal from "./Reveal";

const steps = [
  { n: "01", title: "Discover", desc: "A short call to map your numbers, tools, and the bottleneck that's slowing you down." },
  { n: "02", title: "Design", desc: "We scope the model, dashboard, or automation and agree on a fixed deliverable and timeline." },
  { n: "03", title: "Build", desc: "Senior delivery — no juniors. You get regular check-ins and working versions, not silence." },
  { n: "04", title: "Handoff & scale", desc: "Documented, easy to maintain, and built to extend as you grow. Ongoing support optional." },
];

export default function Process() {
  return (
    <section id="process" className="relative border-y border-white/5 bg-panel/40 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="max-w-2xl">
            <span className="text-sm font-medium uppercase tracking-widest text-brand-400">
              How we work
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Senior delivery, zero drama
            </h2>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08}>
              <div className="relative h-full rounded-2xl border border-white/8 p-6">
                <div className="text-4xl font-bold text-white/10">{s.n}</div>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-white/60">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
