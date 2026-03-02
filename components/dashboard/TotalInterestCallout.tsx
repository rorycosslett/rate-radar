'use client'

import { totalInterestWithFrequency } from '@/lib/mortgage-math'
import type { MortgageData } from '@/types/mortgage'

interface TotalInterestCalloutProps {
  mortgage: MortgageData
}

const freqLabel: Record<string, string> = {
  monthly: 'monthly payments',
  biweekly: 'bi-weekly payments',
  accelerated_biweekly: 'accelerated bi-weekly payments',
  weekly: 'weekly payments',
}

export default function TotalInterestCallout({ mortgage }: TotalInterestCalloutProps) {
  const freq = mortgage.payment_frequency ?? 'monthly'
  const interest = totalInterestWithFrequency(
    mortgage.remaining_balance_cad,
    mortgage.current_rate_percent,
    mortgage.amortization_years_remaining,
    freq
  )

  const formatCad = (n: number) =>
    n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })

  const years = mortgage.amortization_years_remaining
  const interestRatio = (interest / mortgage.remaining_balance_cad).toFixed(2)

  return (
    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs text-zinc-500 uppercase tracking-wide font-medium mb-1">
            Total Interest Remaining
          </p>
          <p className="text-3xl font-bold text-amber-400 tracking-tight">
            {formatCad(interest)}
          </p>
          <p className="text-sm text-zinc-400 mt-1">
            in interest over the next{' '}
            <span className="text-white font-medium">{years} years</span>
            {freq !== 'monthly' && (
              <span className="text-zinc-500"> ({freqLabel[freq]})</span>
            )}
          </p>
        </div>
        <div className="hidden sm:block text-right shrink-0">
          <p className="text-xs text-zinc-400">For every $1 you repay,</p>
          <p className="text-sm text-zinc-400 mt-0.5">
            <span className="text-amber-400 font-semibold">${interestRatio}</span>
            {' '}goes to interest
          </p>
        </div>
      </div>
    </div>
  )
}
