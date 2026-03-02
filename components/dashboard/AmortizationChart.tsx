'use client'

import { buildFrequencyAwareYearBars } from '@/lib/mortgage-math'
import type { MortgageData } from '@/types/mortgage'

interface AmortizationChartProps {
  mortgage: MortgageData
}

export default function AmortizationChart({ mortgage }: AmortizationChartProps) {
  const freq = mortgage.payment_frequency ?? 'monthly'
  const bars = buildFrequencyAwareYearBars(
    mortgage.remaining_balance_cad,
    mortgage.current_rate_percent,
    mortgage.amortization_years_remaining,
    freq
  )

  const maxTotal = Math.max(...bars.map(b => b.principal + b.interest))
  const startingBalance = mortgage.remaining_balance_cad

  const formatK = (n: number) =>
    n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${Math.round(n)}`

  const chartHeight = 120
  const barWidth = 8
  const gap = 3
  const totalWidth = bars.length * (barWidth + gap) - gap

  // Balance line: Y maps [0, startingBalance] → [chartHeight, 0] (inverted — SVG Y=0 is top)
  const startX = 0
  const startY = 0 // starting balance = top of chart
  const balancePoints = bars
    .map((bar, i) => {
      const x = i * (barWidth + gap) + barWidth // right edge of each bar
      const y = chartHeight - (bar.endingBalance / startingBalance) * chartHeight
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  const allBalancePoints = `${startX},${startY.toFixed(1)} ${balancePoints}`

  const totalInterestPaid = bars.reduce((s, b) => s + b.interest, 0)

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-white">Amortization Schedule</h2>
        <p className="text-xs text-zinc-400 mt-0.5">Principal vs interest per year</p>
      </div>

      <svg
        width="100%"
        height={chartHeight + 16}
        viewBox={`0 0 ${totalWidth} ${chartHeight + 16}`}
        preserveAspectRatio="none"
        className="overflow-visible"
      >
        {bars.map((bar, i) => {
          const x = i * (barWidth + gap)
          const totalH = ((bar.principal + bar.interest) / maxTotal) * chartHeight
          const principalH = (bar.principal / maxTotal) * chartHeight
          const interestH = totalH - principalH

          return (
            <g key={bar.year}>
              {/* Interest portion (bottom) */}
              <rect
                x={x}
                y={chartHeight - totalH}
                width={barWidth}
                height={interestH}
                fill="#f59e0b"
                opacity={0.5}
                rx={1}
              />
              {/* Principal portion (top) */}
              <rect
                x={x}
                y={chartHeight - totalH + interestH}
                width={barWidth}
                height={principalH}
                fill="#349b5a"
                rx={1}
              />
              {/* Year label every 5 years */}
              {(bar.year === 1 || bar.year % 5 === 0) && (
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 12}
                  textAnchor="middle"
                  fill="#52525b"
                  fontSize="6"
                >
                  Yr {bar.year}
                </text>
              )}
            </g>
          )
        })}

        {/* Remaining balance overlay line */}
        <polyline
          points={allBalancePoints}
          fill="none"
          stroke="#a1a1aa"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Starting balance dot */}
        <circle cx={startX} cy={startY} r="2" fill="#a1a1aa" opacity="0.7" />
      </svg>

      {/* Legend */}
      <div className="mt-2 flex items-center gap-3 text-xs text-zinc-500">
        <span className="flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-sm bg-[#349b5a]" />
          Principal
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-sm bg-amber-500/60" />
          Interest
        </span>
        <span className="flex items-center gap-1">
          <svg width="14" height="8" className="shrink-0">
            <line x1="0" y1="4" x2="14" y2="4" stroke="#a1a1aa" strokeWidth="1.5" />
          </svg>
          Balance
        </span>
      </div>

      {/* Summary stats below chart */}
      <div className="mt-3 flex gap-4 flex-wrap">
        <div>
          <p className="text-xs text-zinc-400">Year 1 interest</p>
          <p className="text-sm font-medium text-amber-400">{formatK(bars[0]?.interest ?? 0)}</p>
        </div>
        {bars.length >= 5 && (
          <div>
            <p className="text-xs text-zinc-400">Year 5 interest</p>
            <p className="text-sm font-medium text-amber-400">{formatK(bars[4]?.interest ?? 0)}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-zinc-400">Total interest</p>
          <p className="text-sm font-medium text-zinc-300">{formatK(totalInterestPaid)}</p>
        </div>
        {bars.length >= 5 && (
          <div>
            <p className="text-xs text-zinc-400">Balance yr 5</p>
            <p className="text-sm font-medium text-zinc-400">{formatK(bars[4]?.endingBalance ?? 0)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
