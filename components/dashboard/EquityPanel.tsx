'use client'

import type { MortgageData } from '@/types/mortgage'

interface EquityPanelProps {
  mortgage: MortgageData
}

export default function EquityPanel({ mortgage }: EquityPanelProps) {
  const propertyValue = mortgage.property_value_cad!
  const equity = propertyValue - mortgage.remaining_balance_cad
  const ltv = (mortgage.remaining_balance_cad / propertyValue) * 100
  const ltvClamped = Math.min(100, Math.max(0, ltv))

  const formatCad = (n: number) =>
    n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm h-full flex flex-col gap-4">
      <h2 className="text-base font-semibold text-white">Equity Position</h2>

      {/* Equity headline + LTV bar — centred in remaining space */}
      <div className="flex-1 flex flex-col justify-center gap-4">
        <div>
          <p className="text-2xl font-bold text-white">{formatCad(equity)}</p>
          <p className="text-xs text-zinc-400 mt-0.5">in home equity</p>
        </div>

        {/* LTV bar */}
        <div>
          <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
            <span>Loan-to-value</span>
            <span className={ltv < 80 ? 'text-green-400' : 'text-amber-400'}>
              {ltv.toFixed(1)}% LTV
            </span>
          </div>
          <div className="relative h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${ltv < 80 ? 'bg-green-500' : 'bg-amber-500'}`}
              style={{ width: `${ltvClamped}%` }}
            />
            <div className="absolute top-0 bottom-0 w-px bg-zinc-500" style={{ left: '80%' }} />
          </div>
          <div className="relative text-xs text-zinc-500 mt-1 overflow-hidden">
            <span className="absolute left-0">0%</span>
            <span className="absolute" style={{ left: '80%', transform: 'translateX(-50%)' }}>80%</span>
            <span className="absolute right-0">100%</span>
          </div>
          <div className="h-3" />
        </div>
      </div>
    </div>
  )
}
