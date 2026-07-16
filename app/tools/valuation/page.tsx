"use client";
import { useMemo, useState } from "react";
import ToolShell from "@/components/ToolShell";
import { computeValuation, sensitivity, type ValInputs } from "./lib";

const defaults: ValInputs = {
  revenue: 20000000,
  growthPct: 12,
  ebitMarginPct: 18,
  taxPct: 9,
  daPct: 5,
  capexPct: 6,
  nwcPct: 10,
  waccPct: 12,
  terminalGrowthPct: 3,
  netDebt: 4000000,
  evEbitdaMult: 8,
  evRevenueMult: 2,
  years: 5,
};

const fields: { key: keyof ValInputs; label: string; suffix?: string; step?: number }[] = [
  { key: "revenue", label: "Current revenue", suffix: "AED" },
  { key: "growthPct", label: "Revenue growth", suffix: "%", step: 0.5 },
  { key: "ebitMarginPct", label: "EBIT margin", suffix: "%", step: 0.5 },
  { key: "taxPct", label: "Tax rate", suffix: "%", step: 0.5 },
  { key: "daPct", label: "D&A (% rev)", suffix: "%", step: 0.5 },
  { key: "capexPct", label: "Capex (% rev)", suffix: "%", step: 0.5 },
  { key: "nwcPct", label: "Δ NWC (% Δrev)", suffix: "%", step: 0.5 },
  { key: "waccPct", label: "WACC", suffix: "%", step: 0.25 },
  { key: "terminalGrowthPct", label: "Terminal growth", suffix: "%", step: 0.25 },
  { key: "netDebt", label: "Net debt", suffix: "AED" },
  { key: "evEbitdaMult", label: "Comp EV/EBITDA", suffix: "x", step: 0.5 },
  { key: "evRevenueMult", label: "Comp EV/Revenue", suffix: "x", step: 0.5 },
];

const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const money = (n: number) => {
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return fmt(n);
};

export default function Valuation() {
  const [inp, setInp] = useState<ValInputs>(defaults);
  const r = useMemo(() => computeValuation(inp), [inp]);
  const set = (k: keyof ValInputs, v: string) => setInp((s) => ({ ...s, [k]: v === "" ? 0 : Number(v) }));

  const waccs = [inp.waccPct - 2, inp.waccPct - 1, inp.waccPct, inp.waccPct + 1, inp.waccPct + 2];
  const growths = [inp.terminalGrowthPct - 1, inp.terminalGrowthPct - 0.5, inp.terminalGrowthPct, inp.terminalGrowthPct + 0.5, inp.terminalGrowthPct + 1];
  const grid = useMemo(() => sensitivity(inp, waccs, growths), [inp]);
  const flat = grid.flat();
  const gmin = Math.min(...flat), gmax = Math.max(...flat);
  const heat = (v: number) => {
    const t = gmax === gmin ? 0.5 : (v - gmin) / (gmax - gmin);
    return `rgba(124,140,255,${0.15 + t * 0.6})`;
  };

  // football field
  const methods = [
    { label: "DCF", ev: r.enterpriseValue },
    { label: "EV/EBITDA comps", ev: r.evComps },
    { label: "EV/Revenue comps", ev: r.evRevComps },
    { label: "Blended", ev: r.blendedEV },
  ];
  const maxEV = Math.max(...methods.map((m) => m.ev), 1);

  return (
    <ToolShell
      eyebrow="Live tool · Corporate Finance"
      title="Business Valuation Model"
      subtitle="A discounted cash flow model triangulated with trading comparables — enterprise value, equity value, and a WACC × terminal-growth sensitivity grid. IFRS-aligned methodology."
      downloadHref="/downloads/TaskStream_Valuation_OnePager.pdf"
      downloadLabel="Sample one-pager (PDF)"
    >
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <div className="glass h-fit rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white/70">Assumptions</h2>
            <button onClick={() => setInp(defaults)} className="text-xs text-brand-400 hover:text-white">Reset</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="text-xs text-white/50">{f.label}</span>
                <div className="mt-1 flex items-center rounded-lg border border-white/10 bg-white/5 px-2 focus-within:border-brand-400">
                  <input type="number" step={f.step ?? 1} value={inp[f.key]} onChange={(e) => set(f.key, e.target.value)} className="w-full bg-transparent py-2 text-sm outline-none" />
                  {f.suffix && <span className="pl-1 text-xs text-white/40">{f.suffix}</span>}
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wide text-white/50">Enterprise value (DCF)</div>
              <div className="mt-1 text-2xl font-bold gradient-text">AED {money(r.enterpriseValue)}</div>
              <div className="mt-1 text-xs text-white/45">PV FCF {money(r.pvFcfSum)} + PV TV {money(r.pvTerminal)}</div>
            </div>
            <div className="glass rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wide text-white/50">Equity value</div>
              <div className="mt-1 text-2xl font-bold gradient-text">AED {money(r.equityValue)}</div>
              <div className="mt-1 text-xs text-white/45">EV − net debt {money(inp.netDebt)}</div>
            </div>
            <div className="glass rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wide text-white/50">Blended EV</div>
              <div className="mt-1 text-2xl font-bold">AED {money(r.blendedEV)}</div>
              <div className="mt-1 text-xs text-white/45">DCF + comparables</div>
            </div>
          </div>

          {/* football field */}
          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white/70">Valuation range by method</h3>
            <div className="mt-4 space-y-3">
              {methods.map((m) => (
                <div key={m.label} className="flex items-center gap-3">
                  <div className="w-36 shrink-0 text-sm text-white/60">{m.label}</div>
                  <div className="h-6 flex-1 overflow-hidden rounded-full bg-white/5">
                    <div className="flex h-full items-center justify-end rounded-full bg-gradient-to-r from-brand-500 to-violetx pr-2 text-xs font-medium" style={{ width: `${(m.ev / maxEV) * 100}%` }}>
                      {money(m.ev)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* projection */}
          <div className="glass overflow-x-auto rounded-2xl p-5">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/70">FCF projection</h3>
            <table className="w-full text-right text-sm">
              <thead className="text-xs uppercase text-white/40">
                <tr><th className="py-2 text-left">Year</th><th>Revenue</th><th>EBITDA</th><th>FCF</th><th>PV of FCF</th></tr>
              </thead>
              <tbody>
                {r.rows.map((x) => (
                  <tr key={x.year} className="border-t border-white/5">
                    <td className="py-2 text-left text-white/60">Year {x.year}</td>
                    <td className="text-white/70">{money(x.revenue)}</td>
                    <td className="text-white/70">{money(x.ebitda)}</td>
                    <td>{money(x.fcf)}</td>
                    <td className="font-medium">{money(x.pvFcf)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* sensitivity */}
          <div className="glass overflow-x-auto rounded-2xl p-5">
            <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-white/70">Sensitivity — Enterprise Value</h3>
            <p className="mb-4 text-xs text-white/40">Rows: WACC · Columns: terminal growth (AED, millions)</p>
            <table className="w-full text-center text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-white/40">WACC ↓ / g →</th>
                  {growths.map((g) => <th key={g} className="p-2 text-white/50">{g.toFixed(1)}%</th>)}
                </tr>
              </thead>
              <tbody>
                {grid.map((row, ri) => (
                  <tr key={ri}>
                    <td className="p-2 font-medium text-white/50">{waccs[ri].toFixed(1)}%</td>
                    {row.map((v, ci) => (
                      <td key={ci} className="p-2 font-medium" style={{ background: heat(v) }}>{(v / 1e6).toFixed(1)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-white/40">Illustrative model with dummy figures. Methodology: unlevered DCF (Gordon-growth terminal value) triangulated with trading comparables.</p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
