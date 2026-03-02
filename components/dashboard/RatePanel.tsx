'use client'

import type { BoCRateData, RateContext } from '@/types/mortgage'

interface RatePanelProps {
  boc: BoCRateData
  rateContext: RateContext | null
}


const DIRECTION_ICON = {
  up: '↑',
  down: '↓',
  flat: '→',
}

const DIRECTION_COLOR = {
  up: 'text-red-400',
  down: 'text-green-400',
  flat: 'text-zinc-400',
}

function RateRow({
  label,
  value,
  sub,
}: {
  label: string
  value: string
  sub?: string
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
      <div>
        <p className="text-xs text-white">{label}</p>
        {sub && <p className="text-xs text-zinc-500">{sub}</p>}
      </div>
      <span className="text-sm font-semibold text-white tabular-nums">{value}</span>
    </div>
  )
}

export default function RatePanel({ boc, rateContext }: RatePanelProps) {
  return (
    <div className="rounded-2xl bg-zinc-900 p-5 space-y-4 shadow-sm">
      {/* Header */}
      <h2 className="text-base font-semibold text-white">Rate Environment</h2>

      {/* Rate rows */}
      <div>
        <RateRow
          label="BoC Overnight Rate"
          value={`${boc.overnight_rate.toFixed(2)}%`}
          sub={`Next decision: ${new Date(boc.next_decision_date + 'T00:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}`}
        />
        <RateRow label="Prime Rate" value={`${boc.prime_rate.toFixed(2)}%`} />
        <RateRow label="Big 6 Avg 5-yr Fixed" value={`${boc.avg_5yr_fixed.toFixed(2)}%`} />
        <RateRow label="Best Variable" value={`${boc.best_variable.toFixed(2)}%`} sub="Prime − 0.90" />
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-xs text-white">5-yr Bond Yield</p>
            <p className="text-xs text-zinc-500">Leads fixed rates by ~3 months</p>
          </div>
          <span className="text-sm font-semibold text-white tabular-nums">
            {boc.bond_yield_5yr.toFixed(2)}%{' '}
            <span className={`text-xs ${DIRECTION_COLOR[boc.bond_yield_direction]}`}>
              {DIRECTION_ICON[boc.bond_yield_direction]}
            </span>
          </span>
        </div>
      </div>

      {/* AI interpretation */}
      {rateContext && (
        <div className="rounded-lg bg-zinc-800 px-3 py-2.5">
          <p className="text-xs text-zinc-300 leading-relaxed">{rateContext.interpretation}</p>
        </div>
      )}

      <p className="text-xs text-zinc-500">
        Last updated: {boc.last_updated} · Source: Bank of Canada
      </p>
    </div>
  )
}
