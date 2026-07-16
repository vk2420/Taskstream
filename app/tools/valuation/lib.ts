export type ValInputs = {
  revenue: number;
  growthPct: number;
  ebitMarginPct: number;
  taxPct: number;
  daPct: number;        // D&A as % of revenue
  capexPct: number;     // capex as % of revenue
  nwcPct: number;       // change in NWC as % of incremental revenue
  waccPct: number;
  terminalGrowthPct: number;
  netDebt: number;
  evEbitdaMult: number; // comparables
  evRevenueMult: number;
  years: number;
};

export type ProjRow = {
  year: number;
  revenue: number;
  ebit: number;
  ebitda: number;
  nopat: number;
  fcf: number;
  discountFactor: number;
  pvFcf: number;
};

export type ValResults = {
  rows: ProjRow[];
  pvFcfSum: number;
  terminalValue: number;
  pvTerminal: number;
  enterpriseValue: number;
  equityValue: number;
  evComps: number;
  evRevComps: number;
  blendedEV: number;
};

export function computeValuation(i: ValInputs): ValResults {
  const rows: ProjRow[] = [];
  const wacc = i.waccPct / 100;
  let prevRev = i.revenue;
  let pvFcfSum = 0;
  let lastFcf = 0;

  for (let y = 1; y <= i.years; y++) {
    const revenue = prevRev * (1 + i.growthPct / 100);
    const incRevenue = revenue - prevRev;
    const ebit = revenue * (i.ebitMarginPct / 100);
    const da = revenue * (i.daPct / 100);
    const ebitda = ebit + da;
    const nopat = ebit * (1 - i.taxPct / 100);
    const capex = revenue * (i.capexPct / 100);
    const dNwc = incRevenue * (i.nwcPct / 100);
    const fcf = nopat + da - capex - dNwc;
    const discountFactor = 1 / Math.pow(1 + wacc, y);
    const pvFcf = fcf * discountFactor;
    pvFcfSum += pvFcf;
    lastFcf = fcf;
    rows.push({ year: y, revenue, ebit, ebitda, nopat, fcf, discountFactor, pvFcf });
    prevRev = revenue;
  }

  const g = i.terminalGrowthPct / 100;
  const terminalValue = wacc > g ? (lastFcf * (1 + g)) / (wacc - g) : 0;
  const pvTerminal = terminalValue / Math.pow(1 + wacc, i.years);
  const enterpriseValue = pvFcfSum + pvTerminal;
  const equityValue = enterpriseValue - i.netDebt;

  const lastEbitda = rows[rows.length - 1].ebitda;
  const lastRevenue = rows[rows.length - 1].revenue;
  const evComps = lastEbitda * i.evEbitdaMult;
  const evRevComps = lastRevenue * i.evRevenueMult;
  const blendedEV = (enterpriseValue + evComps + evRevComps) / 3;

  return { rows, pvFcfSum, terminalValue, pvTerminal, enterpriseValue, equityValue, evComps, evRevComps, blendedEV };
}

// Sensitivity: EV across WACC x terminal growth grid
export function sensitivity(i: ValInputs, waccs: number[], growths: number[]): number[][] {
  return waccs.map((w) =>
    growths.map((g) => computeValuation({ ...i, waccPct: w, terminalGrowthPct: g }).enterpriseValue)
  );
}
