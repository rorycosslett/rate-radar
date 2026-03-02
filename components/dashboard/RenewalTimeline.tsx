'use client'

import type { BoCRateData } from '@/types/mortgage'
import { daysBetween } from '@/lib/mortgage-math'

interface RenewalTimelineProps {
  termEndDate: string
  boc: BoCRateData
}

interface TimelineEvent {
  date: string
  label: string
  type: 'renewal' | 'boc' | 'window'
}

export default function RenewalTimeline({ termEndDate, boc }: RenewalTimelineProps) {
  const today = new Date().toISOString().split('T')[0]

  // Shopping window = 90–120 days before renewal
  const renewalDate = new Date(termEndDate + 'T00:00:00')
  const windowStart = new Date(renewalDate)
  windowStart.setDate(windowStart.getDate() - 120)
  const windowEnd = new Date(renewalDate)
  windowEnd.setDate(windowEnd.getDate() - 90)

  const windowStartStr = windowStart.toISOString().split('T')[0]
  const windowEndStr = windowEnd.toISOString().split('T')[0]

  const events: TimelineEvent[] = [
    { date: boc.next_decision_date, label: 'BoC decision', type: 'boc' as const },
    { date: windowStartStr, label: 'Start shopping', type: 'window' as const },
    { date: windowEndStr, label: 'Lock rate', type: 'window' as const },
    { date: termEndDate, label: 'Renewal', type: 'renewal' as const },
  ]
    .filter(e => e.date > today)
    .sort((a, b) => a.date.localeCompare(b.date))

  const TYPE_STYLES = {
    renewal: { dot: 'bg-blue-500', text: 'text-blue-400' },
    boc: { dot: 'bg-amber-500', text: 'text-amber-400' },
    window: { dot: 'bg-green-500', text: 'text-green-400' },
  }

  function formatDate(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-CA', {
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm">
      <h2 className="text-base font-semibold text-white mb-4">Key Dates</h2>

      <div className="space-y-0">
        {events.map((event, i) => {
          const daysAway = daysBetween(today, event.date)
          const styles = TYPE_STYLES[event.type]
          const isLast = i === events.length - 1
          return (
            <div key={i} className="flex items-start gap-3">
              {/* Gutter: dot + connector */}
              <div className="flex flex-col items-center shrink-0 w-3">
                <div className={`w-3 h-3 rounded-full shrink-0 mt-1 ${styles.dot}`} />
                {!isLast && <div className="w-px bg-zinc-800 grow mt-1" style={{ minHeight: '20px' }} />}
              </div>
              {/* Content */}
              <div className={isLast ? 'pb-0' : 'pb-4'}>
                <p className="text-sm text-white">{event.label}</p>
                <p className={`text-xs ${styles.text}`}>
                  {formatDate(event.date)} · {daysAway} days away
                </p>
              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}
