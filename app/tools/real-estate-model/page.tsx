"use client";
import { useMemo, useState } from "react";
import ToolShell from "@/components/ToolShell";
import { computeRE, type REInputs } from "./lib";

const defaults: REInputs = {
  price: 1500000,
  downPct: 25,
  ratePct: 6.5,
  termYears: 25,
  monthlyRent: 9000,
  otherIncomeMo: 0,
  vacancyPct: 6,
  opexPct: 12,
  serviceChargeAnnual: 14000,
  rentGrowthPct: 4,
  expenseGrowthPct: 3,
  appreciationPct: 5,
  holdYears: 10,
  sellingCostPct: 3,
};

const fields: { key: keyof REInputs; label: string; suffix?: string; step?: number }[] = [
  { key: "price", label: "Purchase price", suffix: "AED" },
  { key: "downPct", label: "Down payment", suffix: "%" },
  { key: "ratePct", label: "Mortgage rate", suffix: "%", step: 0.1 },
  { key: "termYears", label: "Loan term", suffix: "yrs" },
  { key: "monthlyRent", label: "Monthly rent", suffix: "AED" },
  { key: "otherIncomeMo", label: "Other income / mo", suffix: "AED" },
  { key: "vacancyPct", label: "Vacancy", suffix: "%" },
  { key: "opexPct", label: "Operating expenses", suffix: "%" },
  { key: "serviceChargeAnnual", label: "Service charge / yr", suffix: "AED" },
  { key: "rentGrowthPct", label: "Rent growth", suffix: "%", step: 0.1 },
  { key: "expenseGrowthPct", label: "Expense growth", suffix: "%", step: 0.1 },
  { key: "appreciationPct", label: "Appreciation", suffix: "%", step: 0.1 },
  { key: "holdYears", label: "Hold period", suffix: "yrs" },
  { key: "sellingCostPct", label: "Selling cost", suffix: "%", step: 0.1 },
];

const fmt = (n: number, d = 0) =>
  n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

function Metric({ label, value, hint, good }: { label: string; value: string; hint?: string; good?: boolean }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="text-xs uppercase tracking-wide text-white/50">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${good ? "gradient-text" : ""}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-white/45">{hint}</div>}
    </div>
  );
}

export default function RealEstateModel() {
  const [inp, setInp] = useState<REInputs>(defaults);
  const r = useMemo(() => computeRE(inp), [inp]);

  const set = (k: keyof REInputs, v: string) =>
    setInp((s) => ({ ...s, [k]: v === "" ? 0 : Number(v) }));

  const maxEquity = Math.max(...r.rows.map((x) => x.equity), 1);
  const maxCF = Math.max(...r.rows.map((x) => Math.abs(x.cashFlow)), 1);

  const exportCsv = () => {
    const header = ["Year", "Effective Gross", "NOI", "Debt Service", "Cash Flow", "Property Value", "Loan Balance", "Equity"];
    const lines = r.rows.map((x) =>
      [x.year, x.gross, x.noi, x.debtService, x.cashFlow, x.propertyValue, x.loanBalance, x.equity]
        .map((v) => Math.round(Number(v))).join(",")
    );
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "taskstream-real-estate-model.csv";
    a.click();
  };

  return (
    <ToolShell
      eyebrow="Live tool · Real Estate"
      title="Real Estate Investment Model"
      subtitle="Underwrite any buy-to-let deal — cap rate, cash-on-cash, IRR, equity growth and a full hold-period projection. Built for Dubai and GCC investors."
      downloadHref="/downloads/TaskStream_Real_Estate_Model.xlsx"
      downloadLabel="Excel version"
    >
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        {/* Inputs */}
        <div className="glass h-fit rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white/70">Deal inputs</h2>
            <button onClick={() => setInp(defaults)} className="text-xs text-brand-400 hover:text-white">Reset</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="text-xs text-white/50">{f.label}</span>
                <div className="mt-1 flex items-center rounded-lg border border-white/10 bg-white/5 px-2 focus-within:border-brand-400">
                  <input
                    type="number"
                    step={f.step ?? 1}
                    value={inp[f.key]}
                    onChange={(e) => set(f.key, e.target.value)}
                    className="w-full bg-transparent py-2 text-sm outline-none"
                  />
                  {f.suffix && <span className="pl-1 text-xs text-white/40">{f.suffix}</span>}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Metric label="Cap rate" value={`${fmt(r.capRate, 2)}%`} hint="Year-1 NOI / price" good />
            <Metric label="Cash-on-cash" value={`${fmt(r.cashOnCash, 2)}%`} hint="Year-1 CF / equity in" good />
            <Metric label="Levered IRR" value={r.irr === null ? "—" : `${fmt(r.irr * 100, 1)}%`} hint={`${inp.holdYears}-yr hold`} good />
            <Metric label="Equity multiple" value={`${fmt(r.equityMultiple, 2)}x`} hint="Total returned / invested" />
            <Metric label="DSCR" value={r.dscr === Infinity ? "∞" : fmt(r.dscr, 2)} hint="NOI / debt service" />
            <Metric label="Monthly mortgage" value={fmt(r.monthlyPI)} hint={`Loan ${fmt(r.loanAmount)} AED`} />
          </div>

          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-white/70">Equity growth over hold</h3>
              <span className="text-xs text-white/40">Property value vs loan balance</span>
            </div>
            <svg viewBox={`0 0 ${r.rows.length * 60 + 20} 180`} className="mt-4 w-full">
              {r.rows.map((x, idx) => {
                const h = (x.equity / maxEquity) * 140;
                return (
                  <g key={x.year}>
                    <rect x={idx * 60 + 20} y={160 - h} width="34" height={h} rx="4" fill="url(#g1)" />
                    <text x={idx * 60 + 37} y={174} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,.4)">Y{x.year}</text>
                  </g>
                );
              })}
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c8cff" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="glass overflow-x-auto rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-white/70">Hold-period projection</h3>
              <button onClick={exportCsv} className="rounded-full border border-white/15 px-4 py-1.5 text-xs text-white/80 hover:border-white/40 hover:text-white">↓ Export CSV</button>
            </div>
            <table className="w-full text-right text-sm">
              <thead className="text-xs uppercase text-white/40">
                <tr>
                  <th className="py-2 text-left">Year</th>
                  <th>NOI</th>
                  <th>Cash flow</th>
                  <th>Value</th>
                  <th>Equity</th>
                </tr>
              </thead>
              <tbody>
                {r.rows.map((x) => (
                  <tr key={x.year} className="border-t border-white/5">
                    <td className="py-2 text-left text-white/60">Year {x.year}</td>
                    <td>{fmt(x.noi)}</td>
                    <td className={x.cashFlow >= 0 ? "text-cyanx" : "text-rose-400"}>{fmt(x.cashFlow)}</td>
                    <td className="text-white/70">{fmt(x.propertyValue)}</td>
                    <td className="font-medium">{fmt(x.equity)}</td>
                  </tr>
                ))}
                <tr className="border-t border-white/10 font-semibold">
                  <td className="py-2 text-left">Net sale proceeds</td>
                  <td colSpan={3} />
                  <td className="gradient-text">{fmt(r.saleProceeds)}</td>
                </tr>
                <tr className="font-semibold">
                  <td className="py-1 text-left">Total profit</td>
                  <td colSpan={3} />
                  <td className="gradient-text">{fmt(r.totalProfit)}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-white/40">
              All figures in AED. Illustrative model with dummy inputs — replace with your deal to underwrite it live.
            </p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
