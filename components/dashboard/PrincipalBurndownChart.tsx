'use client'

import { effectiveMonthlyRate, monthlyPayment, monthsUntil } from '@/lib/mortgage-math'
import type { MortgageData } from '@/types/mortgage'

interface PrincipalBurndownChartProps {
  mortgage: MortgageData
}

function buildBurndownData(mortgage: MortgageData): {
  points: number[]        // cumulative principal paid at each month (index 0 = month 0 = today)
  renewalMonth: number    // months until renewal
  totalMonths: number
} {
  const r = effectiveMonthlyRate(mortgage.current_rate_percent)
  const payment = monthlyPayment(
    mortgage.remaining_balance_cad,
    mortgage.current_rate_percent,
    mortgage.amortization_years_remaining
  )
  const totalMonths = Math.round(mortgage.amortization_years_remaining * 12)
  const renewalMonth = Math.min(monthsUntil(mortgage.term_end_date), totalMonths)

  const points: number[] = [0] // month 0: $0 principal paid (today)
  let balance = mortgage.remaining_balance_cad
  let cumPrincipal = 0

  for (let m = 0; m < totalMonths; m++) {
    if (balance <= 0) {
      points.push(mortgage.remaining_balance_cad)
      break
    }
    const interestPortion = balance * r
    const principalPortion = Math.min(payment - interestPortion, balance)
    cumPrincipal += principalPortion
    balance -= principalPortion
    points.push(Math.min(cumPrincipal, mortgage.remaining_balance_cad))
  }

  return { points, renewalMonth, totalMonths }
}

export default function PrincipalBurndownChart({ mortgage }: PrincipalBurndownChartProps) {
  const { points, renewalMonth, totalMonths } = buildBurndownData(mortgage)

  const formatK = (n: number) =>
    n >= 1_000_000
      ? `$${(n / 1_000_000).toFixed(1)}M`
      : n >= 1000
      ? `$${Math.round(n / 1000)}k`
      : `$${Math.round(n)}`

  const svgWidth = 400
  const svgHeight = 120
  const padLeft = 36
  const padRight = 8
  const padTop = 8
  const padBottom = 20
  const chartW = svgWidth - padLeft - padRight
  const chartH = svgHeight - padTop - padBottom

  const maxPrincipal = mortgage.remaining_balance_cad
  const numPoints = points.length

  // Sample down to ~200 points for performance if long amortization
  const step = Math.max(1, Math.floor(numPoints / 200))
  const sampledIndices: number[] = []
  for (let i = 0; i < numPoints; i += step) sampledIndices.push(i)
  if (sampledIndices[sampledIndices.length - 1] !== numPoints - 1) {
    sampledIndices.push(numPoints - 1)
  }

  const toX = (month: number) => padLeft + (month / (numPoints - 1)) * chartW
  const toY = (value: number) => padTop + chartH - (value / maxPrincipal) * chartH

  const polylinePoints = sampledIndices
    .map(i => `${toX(i).toFixed(1)},${toY(points[i]).toFixed(1)}`)
    .join(' ')

  const renewalX = toX(Math.min(renewalMonth, numPoints - 1))
  const todayX = toX(0)

  const principalAtRenewal = points[Math.min(renewalMonth, points.length - 1)] ?? 0
  const balanceAtRenewal = maxPrincipal - principalAtRenewal

  // Year labels on x-axis every 5 years (or every year if short amortization)
  const yearsTotal = mortgage.amortization_years_remaining
  const labelInterval = yearsTotal <= 10 ? 2 : 5
  const yearLabels: number[] = []
  for (let y = 0; y <= Math.min(yearsTotal, 25); y++) {
    if (y === 0 || y % labelInterval === 0) yearLabels.push(y)
  }

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-white">Principal Burndown</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Cumulative principal paid over remaining amortization</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <svg width="18" height="8">
              <line x1="0" y1="4" x2="18" y2="4" stroke="#a1a1aa" strokeWidth="1.5" strokeDasharray="3 2" />
            </svg>
            Today
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="18" height="8">
              <line x1="0" y1="4" x2="18" y2="4" stroke="#349b5a" strokeWidth="1.5" strokeDasharray="3 2" />
            </svg>
            Renewal
          </span>
        </div>
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        preserveAspectRatio="none"
        className="overflow-visible"
      >
        {/* Y-axis labels */}
        <text x={padLeft - 3} y={padTop + 4} textAnchor="end" fill="#52525b" fontSize="7">
          {formatK(maxPrincipal)}
        </text>
        <text x={padLeft - 3} y={padTop + chartH} textAnchor="end" fill="#52525b" fontSize="7">
          $0
        </text>

        {/* Subtle grid line at top */}
        <line
          x1={padLeft} y1={padTop}
          x2={padLeft + chartW} y2={padTop}
          stroke="#27272a" strokeWidth="0.5"
        />
        {/* Baseline */}
        <line
          x1={padLeft} y1={padTop + chartH}
          x2={padLeft + chartW} y2={padTop + chartH}
          stroke="#27272a" strokeWidth="0.5"
        />

        {/* Area fill under line */}
        <polygon
          points={[
            `${toX(0).toFixed(1)},${(padTop + chartH).toFixed(1)}`,
            ...sampledIndices.map(i => `${toX(i).toFixed(1)},${toY(points[i]).toFixed(1)}`),
            `${toX(numPoints - 1).toFixed(1)},${(padTop + chartH).toFixed(1)}`,
          ].join(' ')}
          fill="#349b5a"
          opacity="0.08"
        />

        {/* Burndown line */}
        <polyline
          points={polylinePoints}
          fill="none"
          stroke="#349b5a"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Today marker */}
        <line
          x1={todayX} y1={padTop}
          x2={todayX} y2={padTop + chartH}
          stroke="#a1a1aa"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <text
          x={todayX + 2} y={padTop + 7}
          fill="#a1a1aa"
          fontSize="6"
        >
          Today
        </text>

        {/* Renewal marker (only if not at the very start or end) */}
        {renewalMonth > 1 && renewalMonth < numPoints - 1 && (
          <>
            <line
              x1={renewalX} y1={padTop}
              x2={renewalX} y2={padTop + chartH}
              stroke="#349b5a"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            <text
              x={renewalX + 2} y={padTop + 7}
              fill="#349b5a"
              fontSize="6"
            >
              Renewal
            </text>
            {/* Dot at renewal point on the line */}
            <circle
              cx={renewalX}
              cy={toY(principalAtRenewal)}
              r="2.5"
              fill="#349b5a"
            />
          </>
        )}

        {/* X-axis year labels */}
        {yearLabels.map(y => {
          const monthIdx = Math.min(y * 12, numPoints - 1)
          const x = toX(monthIdx)
          return (
            <text
              key={y}
              x={x}
              y={svgHeight - 2}
              textAnchor="middle"
              fill="#52525b"
              fontSize="6"
            >
              {y === 0 ? 'Now' : `Yr ${y}`}
            </text>
          )
        })}
      </svg>

      {/* Stats below chart */}
      <div className="mt-3 flex gap-4">
        <div>
          <p className="text-xs text-zinc-400">Paid by renewal</p>
          <p className="text-sm font-medium text-[#349b5a]">{formatK(principalAtRenewal)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Balance at renewal</p>
          <p className="text-sm font-medium text-zinc-300">{formatK(balanceAtRenewal)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Total principal</p>
          <p className="text-sm font-medium text-zinc-500">{formatK(maxPrincipal)}</p>
        </div>
      </div>
    </div>
  )
}
