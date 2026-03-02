'use client'

import type { MortgageData, BoCRateData, ReadinessScore } from '@/types/mortgage'

interface ResponsibilityBoundaryProps {
  mortgage: MortgageData
  readiness: ReadinessScore
  boc: BoCRateData
}

export default function ResponsibilityBoundary({
  mortgage,
  readiness,
  boc,
}: ResponsibilityBoundaryProps) {
  const flagCount = mortgage.contract_flags.length
  const highRiskFlags = mortgage.contract_flags.filter(f => f.risk_level === 'high').length

  const aiItems = [
    `Scored your renewal readiness at ${readiness.score}/100`,
    `Analysed live BoC rate data — overnight at ${boc.overnight_rate.toFixed(2)}%, 5-year bond yield ${boc.bond_yield_5yr.toFixed(2)}% (trending ${boc.bond_yield_direction})`,
    flagCount > 0
      ? `Detected ${flagCount} contract clause${flagCount > 1 ? 's' : ''} — ${highRiskFlags} high risk`
      : 'Reviewed contract clauses — no flags detected',
    `Modelled payment scenarios comparing ${boc.avg_5yr_fixed}% fixed vs ${boc.best_variable.toFixed(2)}% variable`,
  ]

  const termDate = new Date(mortgage.term_end_date).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="rounded-2xl bg-zinc-900 overflow-hidden shadow-sm">
      {/* RateRadar scope */}
      <div className="px-5 pt-5 pb-4">
        <h2 className="text-base font-semibold text-white mb-3">RateRadar Analysis</h2>
        <ul className="space-y-1.5">
          {aiItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-zinc-400">
              <span className="text-[#349b5a] mt-0.5 shrink-0">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Human decision */}
      <div className="px-5 pt-4 pb-5 border-t border-zinc-800">
        <p className="text-xs font-medium text-amber-500 uppercase tracking-wider mb-2">
          Your Mortgage Decision
        </p>
        <p className="text-sm font-semibold text-white mb-2">
          Lock in at {boc.avg_5yr_fixed}% fixed — or go variable at {boc.best_variable.toFixed(2)}%?
        </p>
        <p className="text-sm text-zinc-400 leading-relaxed">
          RateRadar can calculate the payment difference and model rate scenarios. It cannot know your job
          security, whether you plan to sell, how much rate volatility your budget can absorb, or
          your personal risk tolerance. This decision requires a human advisor.
        </p>
        <div className="mt-3 rounded-lg bg-amber-950 border border-amber-800 px-3 py-2 text-xs text-amber-300">
          Discuss with a licensed mortgage broker before your term ends on {termDate}.
        </div>
      </div>
    </div>
  )
}
