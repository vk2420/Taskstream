export type REInputs = {
  price: number;
  downPct: number;
  ratePct: number;
  termYears: number;
  monthlyRent: number;
  otherIncomeMo: number;
  vacancyPct: number;
  opexPct: number;      // operating expenses as % of effective gross income
  serviceChargeAnnual: number;
  rentGrowthPct: number;
  expenseGrowthPct: number;
  appreciationPct: number;
  holdYears: number;
  sellingCostPct: number;
};

export type YearRow = {
  year: number;
  gross: number;
  noi: number;
  debtService: number;
  cashFlow: number;
  propertyValue: number;
  loanBalance: number;
  equity: number;
};

export type REResults = {
  loanAmount: number;
  downPayment: number;
  monthlyPI: number;
  year1NOI: number;
  capRate: number;
  cashOnCash: number;
  dscr: number;
  grm: number;
  rows: YearRow[];
  saleProceeds: number;
  totalProfit: number;
  equityMultiple: number;
  irr: number | null;
};

function pmt(rateMo: number, n: number, principal: number): number {
  if (rateMo === 0) return principal / n;
  return (principal * rateMo) / (1 - Math.pow(1 + rateMo, -n));
}

function loanBalance(principal: number, rateMo: number, n: number, monthsPaid: number): number {
  if (rateMo === 0) return principal * (1 - monthsPaid / n);
  const p = pmt(rateMo, n, principal);
  const bal = principal * Math.pow(1 + rateMo, monthsPaid) - (p * (Math.pow(1 + rateMo, monthsPaid) - 1)) / rateMo;
  return Math.max(0, bal);
}

function irr(cashflows: number[]): number | null {
  // cashflows[0] negative (initial equity). Bisection on NPV.
  const npv = (r: number) => cashflows.reduce((acc, cf, t) => acc + cf / Math.pow(1 + r, t), 0);
  let lo = -0.9, hi = 1.0;
  let flo = npv(lo), fhi = npv(hi);
  if (flo * fhi > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fmid = npv(mid);
    if (Math.abs(fmid) < 1e-6) return mid;
    if (flo * fmid < 0) { hi = mid; fhi = fmid; } else { lo = mid; flo = fmid; }
  }
  return (lo + hi) / 2;
}

export function computeRE(i: REInputs): REResults {
  const downPayment = i.price * (i.downPct / 100);
  const loanAmount = i.price - downPayment;
  const rateMo = i.ratePct / 100 / 12;
  const nMonths = i.termYears * 12;
  const monthlyPI = loanAmount > 0 ? pmt(rateMo, nMonths, loanAmount) : 0;
  const annualDebtService = monthlyPI * 12;

  const rows: YearRow[] = [];
  const equityCashflows: number[] = [-downPayment];

  for (let y = 1; y <= i.holdYears; y++) {
    const rentFactor = Math.pow(1 + i.rentGrowthPct / 100, y - 1);
    const expFactor = Math.pow(1 + i.expenseGrowthPct / 100, y - 1);
    const potentialGross = (i.monthlyRent + i.otherIncomeMo) * 12 * rentFactor;
    const effectiveGross = potentialGross * (1 - i.vacancyPct / 100);
    const opex = effectiveGross * (i.opexPct / 100) + i.serviceChargeAnnual * expFactor;
    const noi = effectiveGross - opex;
    const cashFlow = noi - annualDebtService;
    const propertyValue = i.price * Math.pow(1 + i.appreciationPct / 100, y);
    const loanBal = loanBalance(loanAmount, rateMo, nMonths, y * 12);
    const equity = propertyValue - loanBal;

    let yearCash = cashFlow;
    if (y === i.holdYears) {
      const saleProceeds = propertyValue * (1 - i.sellingCostPct / 100) - loanBal;
      yearCash += saleProceeds;
    }
    equityCashflows.push(yearCash);

    rows.push({
      year: y,
      gross: effectiveGross,
      noi,
      debtService: annualDebtService,
      cashFlow,
      propertyValue,
      loanBalance: loanBal,
      equity,
    });
  }

  const year1NOI = rows[0]?.noi ?? 0;
  const capRate = i.price > 0 ? (year1NOI / i.price) * 100 : 0;
  const cashOnCash = downPayment > 0 ? (rows[0].cashFlow / downPayment) * 100 : 0;
  const dscr = annualDebtService > 0 ? year1NOI / annualDebtService : Infinity;
  const grm = i.monthlyRent > 0 ? i.price / (i.monthlyRent * 12) : 0;

  const last = rows[rows.length - 1];
  const finalPropValue = last.propertyValue;
  const finalLoanBal = last.loanBalance;
  const saleProceeds = finalPropValue * (1 - i.sellingCostPct / 100) - finalLoanBal;
  const totalCashFlow = rows.reduce((a, r) => a + r.cashFlow, 0);
  const totalProfit = totalCashFlow + saleProceeds - downPayment;
  const equityMultiple = downPayment > 0 ? (totalCashFlow + saleProceeds) / downPayment : 0;

  return {
    loanAmount,
    downPayment,
    monthlyPI,
    year1NOI,
    capRate,
    cashOnCash,
    dscr,
    grm,
    rows,
    saleProceeds,
    totalProfit,
    equityMultiple,
    irr: irr(equityCashflows),
  };
}
