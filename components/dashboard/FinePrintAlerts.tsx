'use client'

import { useState } from 'react'
import type { ContractFlag } from '@/types/mortgage'

interface FinePrintAlertsProps {
  flags: ContractFlag[]
}

const RISK_CONFIG = {
  high: {
    badge: 'bg-red-950 text-red-400 border-red-800',
    border: 'border-red-900',
    icon: '⚠',
    label: 'High Risk',
  },
  medium: {
    badge: 'bg-amber-950 text-amber-400 border-amber-800',
    border: 'border-amber-900',
    icon: '!',
    label: 'Medium Risk',
  },
  low: {
    badge: 'bg-zinc-800 text-zinc-400 border-zinc-700',
    border: 'border-zinc-800',
    icon: 'i',
    label: 'Low Risk',
  },
}

function FlagCard({ flag }: { flag: ContractFlag }) {
  const [expanded, setExpanded] = useState(false)
  const config = RISK_CONFIG[flag.risk_level]

  return (
    <div className={`rounded-lg border ${config.border} bg-zinc-900 overflow-hidden`}>
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-start gap-3 p-3 text-left hover:bg-zinc-800/50 transition-colors"
      >
        <span
          className={`shrink-0 mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full border text-xs font-bold ${config.badge}`}
        >
          {config.icon}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-xs font-semibold ${config.badge.split(' ')[1]}`}>
              {config.label}
            </span>
            {flag.estimated_cost_cad !== null && (
              <span className="text-xs text-zinc-500">
                ~${flag.estimated_cost_cad.toLocaleString('en-CA')} estimated cost
              </span>
            )}
          </div>
          <p className="text-sm text-zinc-300">{flag.plain_english}</p>
        </div>
        <span className="shrink-0 text-zinc-400 text-xs mt-0.5">
          {expanded ? '▲' : '▼'}
        </span>
      </button>

      {expanded && (
        <div className="px-3 pb-3 border-t border-zinc-800">
          <p className="text-xs text-zinc-500 mt-2 mb-1 font-medium uppercase tracking-wide">
            Exact clause
          </p>
          <blockquote className="text-xs text-zinc-400 italic border-l-2 border-zinc-700 pl-3 leading-relaxed">
            "{flag.clause}"
          </blockquote>
        </div>
      )}
    </div>
  )
}

export default function FinePrintAlerts({ flags }: FinePrintAlertsProps) {
  if (flags.length === 0) return null

  const highCount = flags.filter(f => f.risk_level === 'high').length

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-white">Fine Print Alerts</h2>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${
            highCount > 0
              ? 'bg-red-950 border-red-800 text-red-400'
              : 'bg-amber-950 border-amber-800 text-amber-400'
          }`}
        >
          {flags.length} {flags.length === 1 ? 'risk' : 'risks'} found
        </span>
      </div>

      <div className="space-y-2">
        {flags
          .sort((a, b) => {
            const order = { high: 0, medium: 1, low: 2 }
            return order[a.risk_level] - order[b.risk_level]
          })
          .map((flag, i) => (
            <FlagCard key={i} flag={flag} />
          ))}
      </div>

      <p className="mt-3 text-xs text-zinc-400">
        Tap each alert to see the exact clause from your document.
      </p>
    </div>
  )
}
