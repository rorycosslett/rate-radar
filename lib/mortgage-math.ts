// Canadian mortgage math helpers
// Canadian mortgages compound semi-annually by law (Interest Act)

// Convert annual rate to effective monthly rate (semi-annual compounding)
export function effectiveMonthlyRate(annualRatePercent: number): number {
  const semiAnnualRate = annualRatePercent / 100 / 2
  return Math.pow(1 + semiAnnualRate, 2 / 12) - 1
}

// Standard monthly payment for a mortgage
export function monthlyPayment(
  principal: number,
  annualRatePercent: number,
  amortizationYears: number
): number {
  const r = effectiveMonthlyRate(annualRatePercent)
  const n = amortizationYears * 12
  if (r === 0) return principal / n
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

// Total interest paid over full amortization
export function totalInterest(
  principal: number,
  annualRatePercent: number,
  amortizationYears: number
): number {
  const payment = monthlyPayment(principal, annualRatePercent, amortizationYears)
  return payment * amortizationYears * 12 - principal
}

// Days between two ISO date strings
export function daysBetween(from: string, to: string): number {
  const a = new Date(from)
  const b = new Date(to)
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24))
}

// Months remaining until a date
export function monthsUntil(isoDate: string): number {
  return Math.max(0, Math.round(daysBetween(new Date().toISOString().split('T')[0], isoDate) / 30.44))
}

// Remaining balance after n payments
export function remainingBalance(
  original: number,
  annualRatePercent: number,
  amortizationYears: number,
  paymentsMade: number
): number {
  const r = effectiveMonthlyRate(annualRatePercent)
  const n = amortizationYears * 12
  const payment = monthlyPayment(original, annualRatePercent, amortizationYears)
  return original * Math.pow(1 + r, paymentsMade) - payment * ((Math.pow(1 + r, paymentsMade) - 1) / r)
}

// Payment frequency helpers

export type PaymentFrequency = 'monthly' | 'biweekly' | 'accelerated_biweekly' | 'weekly'

export function paymentsPerYear(frequency: PaymentFrequency): number {
  switch (frequency) {
    case 'weekly':               return 52
    case 'biweekly':             return 26
    case 'accelerated_biweekly': return 26
    case 'monthly':
    default:                     return 12
  }
}

// Per-period payment amount.
// Accelerated biweekly = monthly/2 (26 × monthly/2 = 13 monthly equivalents/yr — the "extra payment" effect).
// Standard biweekly = same annual outflow as monthly, spread over 26 periods.
export function periodicPaymentAmount(
  monthlyPaymentCad: number,
  frequency: PaymentFrequency
): number {
  switch (frequency) {
    case 'weekly':               return (monthlyPaymentCad * 12) / 52
    case 'biweekly':             return (monthlyPaymentCad * 12) / 26
    case 'accelerated_biweekly': return monthlyPaymentCad / 2
    case 'monthly':
    default:                     return monthlyPaymentCad
  }
}

// Total interest paid over full amortization, frequency-aware.
// Uses simulation loop (accurate for all frequencies) instead of payment×n−principal formula (monthly-only).
export function totalInterestWithFrequency(
  principal: number,
  annualRatePercent: number,
  amortizationYears: number,
  frequency: PaymentFrequency = 'monthly'
): number {
  const ppy = paymentsPerYear(frequency)
  const semiAnnual = annualRatePercent / 100 / 2
  const effectiveAnnual = Math.pow(1 + semiAnnual, 2) - 1
  const periodRate = Math.pow(1 + effectiveAnnual, 1 / ppy) - 1

  const monthlyPmt = monthlyPayment(principal, annualRatePercent, amortizationYears)
  const periodicPmt = periodicPaymentAmount(monthlyPmt, frequency)

  let balance = principal
  let totalInterestPaid = 0
  const maxPeriods = ppy * amortizationYears * 2 // safety ceiling

  for (let i = 0; i < maxPeriods; i++) {
    if (balance <= 0.01) break
    const interestPortion = balance * periodRate
    const principalPortion = Math.min(periodicPmt - interestPortion, balance)
    if (principalPortion <= 0) break
    totalInterestPaid += interestPortion
    balance -= principalPortion
  }

  return totalInterestPaid
}

// Per-year amortization data, frequency-aware, including ending balance per year.
// Replaces the inline buildYearBars in AmortizationChart.
export interface YearBar {
  year: number
  principal: number
  interest: number
  endingBalance: number
}

export function buildFrequencyAwareYearBars(
  balance: number,
  annualRatePercent: number,
  amortizationYears: number,
  frequency: PaymentFrequency = 'monthly'
): YearBar[] {
  const ppy = paymentsPerYear(frequency)
  const semiAnnual = annualRatePercent / 100 / 2
  const effectiveAnnual = Math.pow(1 + semiAnnual, 2) - 1
  const periodRate = Math.pow(1 + effectiveAnnual, 1 / ppy) - 1

  const monthlyPmt = monthlyPayment(balance, annualRatePercent, amortizationYears)
  const periodicPmt = periodicPaymentAmount(monthlyPmt, frequency)

  const years = Math.min(amortizationYears, 25)
  const bars: YearBar[] = []
  let runningBalance = balance

  for (let y = 0; y < years; y++) {
    let yearPrincipal = 0
    let yearInterest = 0
    for (let p = 0; p < ppy; p++) {
      if (runningBalance <= 0.01) break
      const interestPortion = runningBalance * periodRate
      const principalPortion = Math.min(periodicPmt - interestPortion, runningBalance)
      if (principalPortion <= 0) break
      yearInterest += interestPortion
      yearPrincipal += principalPortion
      runningBalance -= principalPortion
    }
    bars.push({ year: y + 1, principal: yearPrincipal, interest: yearInterest, endingBalance: Math.max(0, runningBalance) })
    if (runningBalance <= 0.01) break
  }

  return bars
}

// Simple IRD penalty estimate (3 months interest — simplified, not lender-specific)
export function estimateIRDPenalty(
  balance: number,
  currentRatePercent: number,
  marketRatePercent: number,
  monthsRemaining: number
): number {
  const rateDiff = Math.max(0, currentRatePercent - marketRatePercent) / 100
  return balance * rateDiff * (monthsRemaining / 12)
}
