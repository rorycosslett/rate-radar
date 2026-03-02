import type { UserGoals } from '@/types/mortgage'

// Returns true if the given text string likely relates to the user's stated goals.
// Used to decide whether to show a goal-fit badge on insights, actions, and scenario tradeoffs.
export function matchesGoal(text: string, goals: UserGoals | null | undefined): boolean {
  if (!goals) return false
  const t = text.toLowerCase()

  const goalKeywords: Record<UserGoals['mortgage_goal'], string[]> = {
    pay_off_fastest: ['accelerated', 'prepayment', 'principal', 'lump sum', 'shorten', 'amortization', 'pay off', 'faster', 'interest saved', 'interest saving'],
    reduce_monthly_payments: ['monthly payment', 'cash flow', 'lower payment', 'payment reduction', 'afford', 'monthly cost', 'payment decrease'],
    access_equity: ['equity', 'heloc', 'refinanc', 'ltv', 'loan-to-value', 'appraised', 'property value'],
    minimise_penalties: ['penalty', 'ird', 'break', 'discharge', 'prepayment privilege', 'breakage'],
  }

  const rateKeywords: Record<UserGoals['rate_preference'], string[]> = {
    prefer_fixed: ['fixed', 'lock in', 'certainty', 'stability', 'predictable'],
    prefer_variable: ['variable', 'prime', 'rate cut', 'floating', 'prime minus'],
    flexible: [],
  }

  const sellKeywords: Record<UserGoals['sell_timeline'], string[]> = {
    within_2_years: ['sell', 'portable', 'portability', 'short term', 'within 2', '2-year', 'moving'],
    '3_to_5_years': ['sell', 'medium term', '3 to 5', '5-year', '3-year'],
    '5_plus_years': ['long term', 'long-term', 'equity', 'amortization'],
    no_plans_to_sell: ['long term', 'long-term', 'equity', 'build equity'],
  }

  const goalHit = goalKeywords[goals.mortgage_goal].some(k => t.includes(k))
  const rateHit = rateKeywords[goals.rate_preference].some(k => t.includes(k))
  const sellHit = sellKeywords[goals.sell_timeline].some(k => t.includes(k))

  return goalHit || rateHit || sellHit
}
