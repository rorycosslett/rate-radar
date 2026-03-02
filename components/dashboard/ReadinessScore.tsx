'use client'

import type { ReadinessScore, RecommendedAction, UserGoals } from '@/types/mortgage'
import GoalFitBadge from '@/components/quiz/GoalFitBadge'
import { matchesGoal } from '@/lib/goal-match'

interface ReadinessScoreProps {
  data: ReadinessScore
  goals?: UserGoals | null
}

const LABEL_CONFIG = {
  critical: { color: 'text-red-400', gauge: '#ef4444' },
  action_required: { color: 'text-amber-400', gauge: '#f59e0b' },
  on_track: { color: 'text-[#349b5a]', gauge: '#349b5a' },
  excellent: { color: 'text-green-400', gauge: '#22c55e' },
}

const LABEL_TEXT = {
  critical: 'Critical',
  action_required: 'Action Required',
  on_track: 'On Track',
  excellent: 'Excellent',
}

function ScoreGauge({ score, color }: { score: number; color: string }) {
  return (
    <div className="flex flex-col items-center">
      <svg width="120" height="70" viewBox="0 0 120 70">
        {/* Background arc */}
        <path
          d="M 10 60 A 50 50 0 0 1 110 60"
          fill="none"
          stroke="#27272a"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <path
          d="M 10 60 A 50 50 0 0 1 110 60"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 157} 157`}
        />
        {/* Score text */}
        <text x="60" y="51" textAnchor="middle" fill="white" fontSize="22" fontWeight="bold">
          {score}
        </text>
      </svg>
    </div>
  )
}

export default function ReadinessScoreCard({ data, goals }: ReadinessScoreProps) {
  const config = LABEL_CONFIG[data.score_label]

  return (
    <div className="rounded-2xl bg-zinc-900 shadow-sm p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h2 className="text-base font-semibold text-white">Renewal Readiness</h2>
          <p className={`text-lg font-semibold mt-0.5 ${config.color}`}>
            {LABEL_TEXT[data.score_label]}
          </p>
        </div>
        <ScoreGauge score={data.score} color={config.gauge} />
      </div>

      <ul className="space-y-2 mt-4">
        {data.insights.map((insight, i) => (
          <li key={i} className="flex gap-2 text-sm text-zinc-300">
            <span className={`mt-0.5 shrink-0 font-mono text-xs ${config.color}`}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="flex-1">{insight}</span>
            {matchesGoal(insight, goals) && <GoalFitBadge />}
          </li>
        ))}
      </ul>

      {data.recommended_actions && data.recommended_actions.length > 0 && (
        <div className="mt-5 pt-4 border-t border-zinc-800">
          <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">
            Your 4-week action plan
          </h3>
          <ul className="space-y-2">
            {data.recommended_actions.map((item: RecommendedAction, i: number) => (
              <li key={`${item.week}-${i}`} className="flex items-start gap-3 text-sm">
                <span className="shrink-0 font-mono text-xs text-zinc-400 mt-0.5 w-10">
                  Wk {item.week}
                </span>
                <span className="text-zinc-300 flex-1">{item.action}</span>
                <div className="shrink-0 flex items-center gap-1.5">
                  {matchesGoal(item.action, goals) && <GoalFitBadge label="Goal" />}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.owner === 'ai_assisted'
                        ? 'bg-[#349b5a]/10 text-[#349b5a] border border-[#349b5a]/30'
                        : 'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}
                  >
                    {item.owner === 'ai_assisted' ? 'AI can help' : 'You decide'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
