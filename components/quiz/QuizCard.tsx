'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { saveGoals, hasGoals } from '@/lib/mortgage-store'
import type { UserGoals } from '@/types/mortgage'

interface QuizOption {
  value: string
  label: string
  hint: string
}

interface QuizQuestion {
  id: keyof UserGoals
  question: string
  subtext: string
  options: QuizOption[]
  defaultValue: string
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'sell_timeline',
    question: 'When do you plan to sell this property?',
    subtext: 'This shapes whether a short or long-term rate strategy makes sense.',
    options: [
      { value: 'within_2_years', label: 'Within 2 years', hint: 'Flexibility and portability matter most' },
      { value: '3_to_5_years', label: '3–5 years', hint: 'Medium-term planning horizon' },
      { value: '5_plus_years', label: '5+ years', hint: 'Long-term stability is the priority' },
      { value: 'no_plans_to_sell', label: 'No plans to sell', hint: 'Building equity for the long haul' },
    ],
    defaultValue: 'no_plans_to_sell',
  },
  {
    id: 'mortgage_goal',
    question: 'What is your primary mortgage goal?',
    subtext: 'Your top priority guides which renewal strategy to highlight.',
    options: [
      { value: 'pay_off_fastest', label: 'Pay off fastest', hint: 'Minimise total interest paid over time' },
      { value: 'reduce_monthly_payments', label: 'Reduce monthly payments', hint: 'Free up cash flow right now' },
      { value: 'access_equity', label: 'Access equity', hint: 'Refinancing or HELOC potential' },
      { value: 'minimise_penalties', label: 'Minimise penalties', hint: 'Avoid costly break fees' },
    ],
    defaultValue: 'reduce_monthly_payments',
  },
  {
    id: 'rate_preference',
    question: 'What is your rate preference?',
    subtext: 'There is no wrong answer — this helps us frame the advice we give.',
    options: [
      { value: 'prefer_fixed', label: 'Security of fixed', hint: 'Predictable payments, peace of mind' },
      { value: 'prefer_variable', label: 'Flexibility of variable', hint: 'Potentially lower cost over time' },
      { value: 'flexible', label: "I don't mind", hint: 'Show me both options equally' },
    ],
    defaultValue: 'flexible',
  },
  {
    id: 'risk_tolerance',
    question: 'How do you handle financial uncertainty?',
    subtext: 'Variable rates can rise or fall. Your comfort level matters.',
    options: [
      { value: 'conservative', label: 'Conservative', hint: 'I prefer certainty, even at a higher cost' },
      { value: 'moderate', label: 'Moderate', hint: 'I can absorb some rate movement' },
      { value: 'aggressive', label: 'Aggressive', hint: 'I chase the best rate regardless of risk' },
    ],
    defaultValue: 'moderate',
  },
]

function buildGoals(partial: Partial<UserGoals>): UserGoals {
  return {
    sell_timeline: partial.sell_timeline ?? 'no_plans_to_sell',
    mortgage_goal: partial.mortgage_goal ?? 'reduce_monthly_payments',
    rate_preference: partial.rate_preference ?? 'flexible',
    risk_tolerance: partial.risk_tolerance ?? 'moderate',
  }
}

export default function QuizCard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isEditing = searchParams.get('edit') === 'true'
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<UserGoals>>({})

  useEffect(() => {
    if (hasGoals() && !isEditing) {
      router.replace('/intake')
    }
  }, [router, isEditing])

  const current = QUIZ_QUESTIONS[step]
  const totalSteps = QUIZ_QUESTIONS.length

  function advance(updated: Partial<UserGoals>) {
    if (step < totalSteps - 1) {
      setStep(s => s + 1)
    } else {
      const goals = buildGoals(updated)
      saveGoals(goals)
      router.push('/intake')
    }
  }

  function selectAnswer(value: string) {
    const updated = { ...answers, [current.id]: value as UserGoals[typeof current.id] }
    setAnswers(updated)
    advance(updated)
  }

  function skipQuestion() {
    const updated = { ...answers, [current.id]: current.defaultValue as UserGoals[typeof current.id] }
    setAnswers(updated)
    advance(updated)
  }

  function goBack() {
    if (step > 0) setStep(s => s - 1)
  }

  const progressPct = Math.round((step / totalSteps) * 100)

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl">
        {/* Logo header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-white">
            Rate<span className="text-[#349b5a]">Radar</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            A few quick questions to personalize your analysis.
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-zinc-500">
              Question {step + 1} of {totalSteps}
            </span>
            <span className="text-xs text-zinc-500">
              {progressPct}% done
            </span>
          </div>
          <div className="h-1 w-full rounded-full bg-zinc-800">
            <div
              className="h-1 rounded-full bg-[#349b5a] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question — keyed so it re-mounts on step change */}
        <div key={step} className="animate-fade-in">
          <h2 className="text-base font-semibold text-white mb-1">
            {current.question}
          </h2>
          {current.subtext && (
            <p className="text-xs text-zinc-500 mb-5">{current.subtext}</p>
          )}

          {/* Answer option cards */}
          <div className="space-y-3">
            {current.options.map(opt => (
              <button
                key={opt.value}
                onClick={() => selectAnswer(opt.value)}
                className="w-full text-left rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 hover:border-[#349b5a] hover:bg-zinc-700/50 transition-colors group"
              >
                <span className="block text-sm font-medium text-white group-hover:text-[#349b5a] transition-colors">
                  {opt.label}
                </span>
                {opt.hint && (
                  <span className="block text-xs text-zinc-500 mt-0.5">{opt.hint}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation row */}
        <div className="flex items-center justify-between mt-6">
          {step > 0 ? (
            <button
              onClick={goBack}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← Back
            </button>
          ) : (
            <span />
          )}
          <button
            onClick={skipQuestion}
            className="text-xs text-zinc-400 hover:text-zinc-400 transition-colors"
          >
            Skip
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-zinc-400">
        Your data stays in your browser. Nothing is stored on our servers.
      </p>
    </div>
  )
}
