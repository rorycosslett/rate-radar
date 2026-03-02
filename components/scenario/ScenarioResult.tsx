'use client'

import type { ScenarioResult, UserGoals } from '@/types/mortgage'
import GoalFitBadge from '@/components/quiz/GoalFitBadge'
import { matchesGoal } from '@/lib/goal-match'

interface ScenarioResultProps {
  question: string
  result: ScenarioResult
  goals?: UserGoals | null
}

function Delta({ value, prefix = '$' }: { value: number; prefix?: string }) {
  const isPositive = value > 0
  const isNeutral = value === 0
  const formatted = Math.abs(value).toLocaleString('en-CA', { maximumFractionDigits: 0 })
  const color = isNeutral ? 'text-zinc-400' : isPositive ? 'text-red-400' : 'text-green-400'
  const sign = isNeutral ? '' : isPositive ? '+' : '−'

  return (
    <span className={`font-semibold tabular-nums ${color}`}>
      {sign}{prefix}{formatted}
    </span>
  )
}

const CONFIDENCE_CONFIG = {
  high: { label: 'High confidence', color: 'text-green-400', bg: 'bg-green-950 border-green-800' },
  medium: { label: 'Medium confidence', color: 'text-amber-400', bg: 'bg-amber-950 border-amber-800' },
  low: { label: 'Low confidence', color: 'text-red-400', bg: 'bg-red-950 border-red-800' },
}

export default function ScenarioResultCard({ question, result, goals }: ScenarioResultProps) {
  const conf = CONFIDENCE_CONFIG[result.confidence]

  return (
    <div className="rounded-2xl bg-zinc-900 overflow-hidden shadow-sm">
      {/* Question header */}
      <div className="border-b border-zinc-800 px-5 py-3 bg-zinc-800/50">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-wide mb-0.5">Scenario</p>
        <p className="text-sm text-zinc-200">"{question}"</p>
      </div>

      <div className="p-5 space-y-5">
        {/* Summary */}
        <p className="text-base font-medium text-white leading-snug">{result.summary}</p>

        {/* Key metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-zinc-800 p-3">
            <p className="text-xs text-zinc-500 mb-1">Monthly payment change</p>
            <p className="text-2xl">
              <Delta value={result.monthly_payment_change_cad} />
            </p>
            <p className="text-xs text-zinc-400 mt-0.5">per month</p>
          </div>
          <div className="rounded-lg bg-zinc-800 p-3">
            <p className="text-xs text-zinc-500 mb-1">Lifetime interest</p>
            <p className="text-2xl">
              <Delta value={result.lifetime_interest_delta_cad} />
            </p>
            <p className="text-xs text-zinc-400 mt-0.5">
              {result.lifetime_interest_delta_cad <= 0 ? 'saved over amortization' : 'extra cost'}
            </p>
          </div>
        </div>

        {/* Human anchor */}
        {result.human_anchor && (
          <div className="rounded-xl bg-zinc-800 border border-zinc-700 px-4 py-3">
            <p className="text-sm text-zinc-200 leading-relaxed">{result.human_anchor}</p>
          </div>
        )}

        {/* Tradeoffs */}
        <div>
          <p className="text-xs text-zinc-500 font-medium uppercase tracking-wide mb-2">Key tradeoffs</p>
          <ul className="space-y-2">
            {result.key_tradeoffs.map((t, i) => (
              <li key={i} className="flex gap-2 text-sm text-zinc-300 items-start">
                <span className="text-zinc-400 shrink-0">·</span>
                <span className="flex-1">{t}</span>
                {matchesGoal(t, goals) && <GoalFitBadge label="Goal fit" />}
              </li>
            ))}
          </ul>
        </div>

        {/* Watch + confidence row */}
        <div className="flex items-start justify-between gap-4 pt-1 border-t border-zinc-800">
          <div>
            <p className="text-xs text-zinc-500 mb-0.5">What to watch</p>
            <p className="text-xs text-zinc-300 flex items-center gap-1.5">
              {result.what_to_watch}
              {matchesGoal(result.what_to_watch, goals) && <GoalFitBadge label="Goal fit" />}
            </p>
          </div>
          <div className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${conf.bg} ${conf.color}`}>
            {conf.label}
          </div>
        </div>

        {/* Low confidence warning */}
        {result.confidence === 'low' && (
          <div className="rounded-lg bg-red-950 border border-red-900 px-3 py-2.5">
            <p className="text-xs text-red-300">
              This scenario has high uncertainty. A licensed mortgage broker can give you precise numbers based on your full financial picture.
            </p>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-xs text-zinc-700 border-t border-zinc-800 pt-3">
          This is a modelled scenario, not financial advice. Speak to a licensed mortgage advisor before making decisions.
        </p>
      </div>
    </div>
  )
}
