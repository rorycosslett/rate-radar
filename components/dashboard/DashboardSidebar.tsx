'use client'

import Link from 'next/link'
import type { MortgageData, UserGoals } from '@/types/mortgage'
import {
  goalShortLabels,
  rateShortLabels,
  riskShortLabels,
  sellShortLabels,
} from '@/lib/goal-labels'

interface DashboardSidebarProps {
  mortgage: MortgageData
  goals: UserGoals | null
}

function MortgageRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-2 py-1.5 border-b border-zinc-800/60 last:border-0">
      <span className="text-xs text-zinc-500 shrink-0">{label}</span>
      <span className="text-xs font-medium text-zinc-200 text-right">{value}</span>
    </div>
  )
}

function GoalChip({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-zinc-900 border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300">
      {label}
    </span>
  )
}

export default function DashboardSidebar({ mortgage, goals }: DashboardSidebarProps) {
  const formatCad = (n: number) =>
    n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })

  function formatRate(m: MortgageData): string {
    if (m.rate_type === 'split' && m.split_details) {
      return `${m.current_rate_percent.toFixed(2)}% split`
    }
    return `${m.current_rate_percent}% ${m.rate_type}`
  }

  const termEnd = new Date(mortgage.term_end_date + 'T00:00:00').toLocaleDateString('en-CA', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <aside className="hidden lg:block w-64 shrink-0 sticky top-8 self-start">
      <div className="rounded-xl bg-zinc-950 border border-zinc-800 border-l-2 border-l-[#349b5a] overflow-hidden">

        {/* Mortgage section */}
        <div className="p-4">
          <p className="text-[10px] font-semibold text-[#349b5a] uppercase tracking-widest mb-3">
            Your Mortgage
          </p>
          <p className="text-xs font-medium text-zinc-300 mb-0.5">
            {mortgage.borrower_name ?? 'Your mortgage'}
          </p>
          <p className="text-xs text-zinc-500 mb-3">{mortgage.lender}</p>
          <MortgageRow label="Balance" value={formatCad(mortgage.remaining_balance_cad)} />
          <MortgageRow label="Rate" value={formatRate(mortgage)} />
          <MortgageRow label="Monthly" value={formatCad(mortgage.monthly_payment_cad)} />
          <MortgageRow label="Term end" value={termEnd} />
          <Link
            href="/intake"
            className="inline-block mt-3 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            Edit details →
          </Link>
        </div>

        {/* Divider */}
        <div className="border-t border-zinc-800" />

        {/* Goals section */}
        <div className="p-4">
          <p className="text-[10px] font-semibold text-[#349b5a] uppercase tracking-widest mb-3">
            Your Goals
          </p>
          {goals ? (
            <div className="flex flex-wrap gap-1.5">
              <GoalChip label={sellShortLabels[goals.sell_timeline]} />
              <GoalChip label={goalShortLabels[goals.mortgage_goal]} />
              <GoalChip label={rateShortLabels[goals.rate_preference]} />
              <GoalChip label={riskShortLabels[goals.risk_tolerance]} />
            </div>
          ) : (
            <p className="text-xs text-zinc-400">No goals set.</p>
          )}
          <Link
            href="/quiz?edit=true"
            className="inline-block mt-3 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            Edit goals →
          </Link>
        </div>

      </div>
    </aside>
  )
}
