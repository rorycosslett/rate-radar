'use client'

import { daysBetween } from '@/lib/mortgage-math'

interface RenewalCountdownProps {
  termEndDate: string
}

export default function RenewalCountdown({ termEndDate }: RenewalCountdownProps) {
  const today = new Date().toISOString().split('T')[0]
  const days = Math.max(0, daysBetween(today, termEndDate))
  const totalDays = 365 // arc represents ~1 year window
  const progress = Math.max(0, Math.min(1, 1 - days / totalDays))

  // Arc geometry — full circle, progress fills from bottom-left clockwise
  const radius = 54
  const cx = 64
  const cy = 64
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  // Colour based on urgency
  const urgencyColor =
    days <= 90 ? '#ef4444' : days <= 180 ? '#f59e0b' : '#349b5a'

  const urgencyLabel =
    days <= 90 ? 'In shopping window' : days <= 180 ? 'Approaching window' : 'Time to prepare'

  const formattedDate = new Date(termEndDate + 'T00:00:00').toLocaleDateString('en-CA', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div className="flex flex-col h-full rounded-2xl bg-zinc-900 p-5 shadow-sm">
      <h2 className="text-base font-semibold text-white mb-4">Renewal Countdown</h2>
      <div className="flex flex-col items-center justify-between flex-1 gap-4 pt-3">
        {/* Circular arc */}
        <div className="shrink-0">
          <svg className="w-28 h-28" viewBox="0 0 128 128">
            {/* Track */}
            <circle
              cx={cx} cy={cy} r={radius}
              fill="none"
              stroke="#27272a"
              strokeWidth="10"
            />
            {/* Progress */}
            <circle
              cx={cx} cy={cy} r={radius}
              fill="none"
              stroke={urgencyColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform={`rotate(-90 ${cx} ${cy})`}
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
            {/* Days number */}
            <text x={cx} y={cy - 6} textAnchor="middle" fill="white" fontSize="26" fontWeight="bold">
              {days}
            </text>
            <text x={cx} y={cy + 14} textAnchor="middle" fill="#a1a1aa" fontSize="11">
              days
            </text>
          </svg>
        </div>

        {/* Text info */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div>
            <p className="text-xs text-zinc-400">Term ends</p>
            <p className="text-sm font-medium text-white">{formattedDate}</p>
          </div>
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
            style={{ backgroundColor: urgencyColor + '22', color: urgencyColor }}
          >
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: urgencyColor }}
            />
            {urgencyLabel}
          </div>
          <p className="text-xs text-zinc-400">
            Best time to shop: 90–120 days before renewal
          </p>
        </div>
      </div>
    </div>
  )
}
