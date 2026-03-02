'use client'

import { periodicPaymentAmount, paymentsPerYear } from '@/lib/mortgage-math'
import type { MortgageData } from '@/types/mortgage'

interface CurrentPaymentSplitProps {
  mortgage: MortgageData
}

const periodLabel: Record<string, string> = {
  monthly: 'This month\'s payment',
  biweekly: 'This bi-weekly payment',
  accelerated_biweekly: 'This payment',
  weekly: 'This week\'s payment',
}

export default function CurrentPaymentSplit({ mortgage }: CurrentPaymentSplitProps) {
  const freq = mortgage.payment_frequency ?? 'monthly'
  const ppy = paymentsPerYear(freq)

  // Per-period rate using Canadian semi-annual compounding
  const semiAnnual = mortgage.current_rate_percent / 100 / 2
  const effectiveAnnual = Math.pow(1 + semiAnnual, 2) - 1
  const periodRate = Math.pow(1 + effectiveAnnual, 1 / ppy) - 1

  const periodicPmt = periodicPaymentAmount(mortgage.monthly_payment_cad, freq)
  const interestThisPeriod = mortgage.remaining_balance_cad * periodRate
  const principalThisPeriod = Math.max(0, periodicPmt - interestThisPeriod)

  const interestPct = Math.min(100, (interestThisPeriod / periodicPmt) * 100)
  const principalPct = 100 - interestPct

  const formatCad = (n: number) =>
    n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="text-base font-semibold text-white">Current Payment Split</h2>
        <span className="text-sm font-medium text-zinc-300">{formatCad(periodicPmt)}</span>
      </div>
      <p className="text-xs text-zinc-400 mb-4">{periodLabel[freq]}</p>

      {/* Horizontal split bar */}
      <div className="flex rounded-full overflow-hidden h-3 mb-3">
        <div
          className="bg-amber-500/70 transition-all"
          style={{ width: `${interestPct.toFixed(1)}%` }}
        />
        <div
          className="bg-[#349b5a] transition-all"
          style={{ width: `${principalPct.toFixed(1)}%` }}
        />
      </div>

      {/* Dollar amounts */}
      <div className="flex justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-sm bg-amber-500/70 shrink-0" />
          <span className="text-zinc-400">Interest </span>
          <span className="text-amber-400 font-medium">{formatCad(interestThisPeriod)}</span>
          <span className="text-zinc-400">({interestPct.toFixed(0)}%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400">Principal </span>
          <span className="text-[#349b5a] font-medium">{formatCad(principalThisPeriod)}</span>
          <span className="text-zinc-400">({principalPct.toFixed(0)}%)</span>
          <span className="inline-block w-2 h-2 rounded-sm bg-[#349b5a] shrink-0" />
        </div>
      </div>
    </div>
  )
}
