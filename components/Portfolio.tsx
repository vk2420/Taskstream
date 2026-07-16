"use client";
import Link from "next/link";
import Reveal from "./Reveal";

type Item = {
  n: string;
  category: string;
  title: string;
  desc: string;
  tags: string[];
  metric?: string;
  href?: string;
  live?: boolean;
};

const items: Item[] = [
  {
    n: "01",
    category: "Data · Operations",
    title: "Supply Chain Network Intelligence Dashboard",
    desc: "A live GCC distribution network map surfacing lane costs, bottlenecks and service levels from messy operational data — built without direct ERP access.",
    tags: ["Python", "React", "Network analysis"],
    metric: "8,000+ deliveries tracked",
  },
  {
    n: "02",
    category: "Data · People Ops",
    title: "Workforce Skill Matrix & Team Intelligence",
    desc: "A team-intelligence system mapping skills, coverage gaps and capacity across a large operations workforce, turning spreadsheets into a decision tool.",
    tags: ["Dashboards", "Data modeling", "HR analytics"],
    metric: "Full-team visibility",
  },
  {
    n: "03",
    category: "Automation · Logistics",
    title: "Enterprise Pallet Tracking — 20,000+ Assets",
    desc: "Asset-tracking system giving real-time visibility over 20,000+ pallets, replacing manual counts with automated status and location intelligence.",
    tags: ["Automation", "Tracking", "Ops systems"],
    metric: "20,000+ assets live",
  },
  {
    n: "04",
    category: "AI · Automation",
    title: "AI Invoice & Document Extraction",
    desc: "Drop in PDFs, scans or pasted invoices and get a clean, structured table you can export to Excel. Try the working demo — it runs right in your browser.",
    tags: ["AI / LLM", "PDF parsing", "Excel export"],
    href: "/tools/invoice-extractor",
    live: true,
  },
  {
    n: "05",
    category: "Corporate Finance",
    title: "Business Valuation Model",
    desc: "A DCF triangulated with trading comparables — enterprise value, equity value and a WACC × growth sensitivity grid. IFRS-aligned methodology.",
    tags: ["DCF", "Comparables", "IFRS"],
    href: "/tools/valuation",
    live: true,
  },
  {
    n: "06",
    category: "Real Estate Finance",
    title: "Real Estate Investment Model",
    desc: "Underwrite any Dubai buy-to-let deal — cap rate, cash-on-cash, IRR and a full hold-period projection with equity growth. Interactive, with an Excel version.",
    tags: ["Underwriting", "IRR", "Cash flow"],
    href: "/tools/real-estate-model",
    live: true,
  },
];

function Card({ it, i }: { it: Item; i: number }) {
  const inner = (
    <div className="card-glow glass flex h-full flex-col rounded-2xl p-7">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-widest text-brand-400">{it.category}</span>
        {it.live ? (
          <span className="flex items-center gap-1.5 rounded-full bg-cyanx/10 px-2.5 py-1 text-[11px] font-medium text-cyanx">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyanx" /> Live demo
          </span>
        ) : (
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/50">Case study</span>
        )}
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug">{it.title}</h3>
      <p className="mt-2 flex-1 text-sm text-white/60">{it.desc}</p>

      {it.metric && (
        <div className="mt-4 text-sm font-semibold gradient-text">{it.metric}</div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {it.tags.map((t) => (
          <span key={t} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/65">{t}</span>
        ))}
      </div>

      {it.live && (
        <div className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-white transition group-hover:gap-2">
          Try it live <span aria-hidden>→</span>
        </div>
      )}
    </div>
  );

  return (
    <Reveal delay={(i % 3) * 0.08}>
      {it.href ? (
        <Link href={it.href} className="group block h-full">{inner}</Link>
      ) : (
        inner
      )}
    </Reveal>
  );
}

export default function Portfolio() {
  return (
    <section id="portfolio" className="relative mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <div className="max-w-2xl">
          <span className="text-sm font-medium uppercase tracking-widest text-brand-400">Portfolio</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Six ways we turn data into decisions
          </h2>
          <p className="mt-4 text-white/60">
            Three shipped systems from our operations work, and three live tools you
            can use right now — finance, data, and automation in one place.
          </p>
        </div>
      </Reveal>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <Card key={it.n} it={it} i={i} />
        ))}
      </div>
    </section>
  );
}
