// SIP: Future Value using compound interest with monthly contributions
export function calculateSIPMaturity(monthly: number, annualRate: number, years: number): number {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

export function totalInvested(monthly: number, years: number): number {
  return monthly * years * 12;
}

export function sipReturns(monthly: number, annualRate: number, years: number): number {
  return calculateSIPMaturity(monthly, annualRate, years) - totalInvested(monthly, years);
}

// Retirement corpus calculation
export function calculateRetirementCorpus(
  monthlyExpenses: number,
  yearsToRetirement: number,
  inflationRate: number,
  postRetirementReturn: number,
  lifeExpectancyYears: number = 25
): number {
  const futureMonthlyExpense = monthlyExpenses * Math.pow(1 + inflationRate / 100, yearsToRetirement);
  const annualExpense = futureMonthlyExpense * 12;
  const realReturn = (postRetirementReturn - inflationRate) / 100;
  if (realReturn <= 0) return annualExpense * lifeExpectancyYears;
  return (annualExpense * (1 - Math.pow(1 + realReturn, -lifeExpectancyYears))) / realReturn;
}

// Monthly SIP needed to accumulate corpus
export function monthlySIPForCorpus(corpus: number, annualReturn: number, years: number): number {
  const r = annualReturn / 100 / 12;
  const n = years * 12;
  if (r === 0 || n === 0) return corpus / Math.max(n, 1);
  return (corpus * r) / ((Math.pow(1 + r, n) - 1) * (1 + r));
}

// Old regime tax (FY 2024-25, India)
export function calculateOldRegimeTax(grossIncome: number, deductions: number): number {
  const taxable = Math.max(0, grossIncome - deductions - 50000); // 50k standard deduction
  let tax = 0;
  if (taxable <= 250000) tax = 0;
  else if (taxable <= 500000) tax = (taxable - 250000) * 0.05;
  else if (taxable <= 1000000) tax = 12500 + (taxable - 500000) * 0.2;
  else tax = 112500 + (taxable - 1000000) * 0.3;
  // Rebate under 87A (income ≤5L → no tax)
  if (taxable <= 500000) tax = 0;
  return Math.round(tax * 1.04); // 4% cess
}

// New regime tax (FY 2024-25, after budget)
export function calculateNewRegimeTax(grossIncome: number): number {
  const taxable = Math.max(0, grossIncome - 75000); // 75k standard deduction new regime
  let tax = 0;
  if (taxable <= 300000) tax = 0;
  else if (taxable <= 700000) tax = (taxable - 300000) * 0.05;
  else if (taxable <= 1000000) tax = 20000 + (taxable - 700000) * 0.1;
  else if (taxable <= 1200000) tax = 50000 + (taxable - 1000000) * 0.15;
  else if (taxable <= 1500000) tax = 80000 + (taxable - 1200000) * 0.2;
  else tax = 140000 + (taxable - 1500000) * 0.3;
  // Rebate under 87A (income ≤7L → no tax in new regime)
  if (taxable <= 700000) tax = 0;
  return Math.round(tax * 1.04); // 4% cess
}

// Format currency (Indian notation)
export function formatCurrency(amount: number, compact = false): string {
  if (compact) {
    if (Math.abs(amount) >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
    if (Math.abs(amount) >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
    if (Math.abs(amount) >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${Math.round(amount).toLocaleString("en-IN")}`;
  }
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString("en-IN");
}

export function goalProgress(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(1, current / target);
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// SIP yearly growth data for chart
export function sipYearlyGrowth(monthly: number, annualRate: number, years: number) {
  const data: { year: number; invested: number; value: number }[] = [];
  for (let y = 1; y <= years; y++) {
    data.push({
      year: y,
      invested: totalInvested(monthly, y),
      value: calculateSIPMaturity(monthly, annualRate, y),
    });
  }
  return data;
}
