'use client'

import type { MortgageData } from '@/types/mortgage'

interface MortgageSummaryProps {
  mortgage: MortgageData
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5 border-b border-zinc-800 last:border-0">
      <span className="text-xs text-white shrink-0">{label}</span>
      <span className="text-sm font-medium text-white text-right min-w-0">{value}</span>
    </div>
  )
}

export default function MortgageSummary({ mortgage }: MortgageSummaryProps) {
  const formatCad = (n: number) =>
    n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })

  function formatRate(mortgage: MortgageData): string {
    if (mortgage.rate_type === 'split' && mortgage.split_details) {
      const { fixed_rate_percent, variable_rate_percent, fixed_portion_pct } = mortgage.split_details
      const blended = mortgage.current_rate_percent.toFixed(2)
      return `${blended}% split (${fixed_rate_percent}% fixed / ${variable_rate_percent}% variable, ${fixed_portion_pct}/${100 - fixed_portion_pct})`
    }
    return `${mortgage.current_rate_percent}% ${mortgage.rate_type}`
  }

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm">
      <h2 className="text-base font-semibold text-white mb-1">
        {mortgage.borrower_name ? `${mortgage.borrower_name}'s Mortgage` : 'Your Mortgage'}
      </h2>
      <p className="text-xs text-zinc-400 mb-4">{mortgage.lender}</p>

      <div>
        <StatRow
          label="Outstanding balance"
          value={formatCad(mortgage.remaining_balance_cad)}
        />
        <StatRow
          label="Current rate"
          value={formatRate(mortgage)}
        />
        <StatRow
          label="Monthly payment"
          value={formatCad(mortgage.monthly_payment_cad)}
        />
        <StatRow
          label="Amortization remaining"
          value={`${mortgage.amortization_years_remaining} years`}
        />
        <StatRow
          label="Term end"
          value={new Date(mortgage.term_end_date + 'T00:00:00').toLocaleDateString('en-CA', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        />
        {mortgage.mortgage_start_date && (
          <StatRow
            label="Mortgage start"
            value={new Date(mortgage.mortgage_start_date + 'T00:00:00').toLocaleDateString('en-CA', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          />
        )}
        <StatRow
          label="Mortgage end"
          value={(() => {
            const end = new Date()
            end.setFullYear(end.getFullYear() + mortgage.amortization_years_remaining)
            return end.toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })
          })()}
        />
        {mortgage.payment_frequency && mortgage.payment_frequency !== 'monthly' && (
          <StatRow
            label="Payment frequency"
            value={
              {
                biweekly: 'Bi-weekly',
                accelerated_biweekly: 'Accelerated bi-weekly',
                weekly: 'Weekly',
                monthly: 'Monthly',
              }[mortgage.payment_frequency]
            }
          />
        )}
        {mortgage.prepayment_annual_percent != null && (
          <StatRow
            label="Prepayment privilege"
            value={`${mortgage.prepayment_annual_percent}% annually`}
          />
        )}
      </div>
    </div>
  )
}
