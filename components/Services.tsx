"use client";
import { useRef } from "react";
import type { MouseEvent, ReactNode } from "react";
import Reveal from "./Reveal";

type Service = {
  title: string;
  desc: string;
  points: string[];
  icon: ReactNode;
};

const services: Service[] = [
  {
    title: "Finance & FP&A",
    desc: "Board-ready models and reporting from chartered professionals.",
    points: ["3-statement & scenario models", "Budgets, forecasts & variance", "Valuations & due diligence", "Investor & board decks"],
    icon: (
      <path d="M4 19V5m0 14h16M8 15l3-3 2 2 5-6" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    title: "Data & Dashboards",
    desc: "Live visibility into the numbers that actually move the business.",
    points: ["Power BI & Excel dashboards", "KPI & MIS reporting", "Data cleaning & modeling", "Self-serve reporting"],
    icon: (
      <path d="M4 20h16M7 16v-5m5 5V7m5 9v-8" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    title: "Workflow Automation",
    desc: "Kill the manual work — reconciliations, reports, and busywork.",
    points: ["Excel & spreadsheet automation", "ERP & tool integrations", "Reporting pipelines", "Process re-engineering"],
    icon: (
      <path d="M12 3v3m0 12v3m9-9h-3M6 12H3m13.5-6.5-2 2m-7 7-2 2m11 0-2-2m-7-7-2-2M12 8a4 4 0 100 8 4 4 0 000-8Z" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    title: "Product & Ops",
    desc: "Supply-chain and product operators who make systems run.",
    points: ["Ops & supply-chain design", "Product & process management", "Vendor & inventory workflows", "0-to-1 systems setup"],
    icon: (
      <path d="M3 7l9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
];

function Card({ s, i }: { s: Service; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <Reveal delay={i * 0.08}>
      <div
        ref={ref}
        onMouseMove={onMove}
        className="card-glow glass h-full rounded-2xl p-7"
      >
        <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-500/20 to-violetx/20 text-brand-400">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            {s.icon}
          </svg>
        </div>
        <h3 className="text-xl font-semibold">{s.title}</h3>
        <p className="mt-2 text-sm text-white/60">{s.desc}</p>
        <ul className="mt-5 space-y-2">
          {s.points.map((p) => (
            <li key={p} className="flex items-start gap-2 text-sm text-white/75">
              <svg className="mt-0.5 shrink-0 text-cyanx" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

export default function Services() {
  return (
    <section id="services" className="relative mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <div className="max-w-2xl">
          <span className="text-sm font-medium uppercase tracking-widest text-brand-400">
            What we do
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            One team for the whole back office
          </h2>
          <p className="mt-4 text-white/60">
            Most agencies do one thing. TaskStream connects your finance, data,
            and operations so nothing falls through the cracks.
          </p>
        </div>
      </Reveal>

      <div className="mt-14 grid gap-6 sm:grid-cols-2">
        {services.map((s, i) => (
          <Card key={s.title} s={s} i={i} />
        ))}
      </div>
    </section>
  );
}
