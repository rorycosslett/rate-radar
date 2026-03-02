import type { UserGoals } from '@/types/mortgage'

export const goalLabels: Record<UserGoals['mortgage_goal'], string> = {
  pay_off_fastest: 'Pay off mortgage as fast as possible (minimise total interest)',
  reduce_monthly_payments: 'Reduce monthly payment burden (improve cash flow)',
  access_equity: 'Access home equity (potential refinance or HELOC)',
  minimise_penalties: 'Avoid break penalties (stay flexible)',
}

export const goalShortLabels: Record<UserGoals['mortgage_goal'], string> = {
  pay_off_fastest: 'Pay off fastest',
  reduce_monthly_payments: 'Reduce monthly payments',
  access_equity: 'Access equity',
  minimise_penalties: 'Minimise penalties',
}

export const rateLabels: Record<UserGoals['rate_preference'], string> = {
  prefer_fixed: 'Strongly prefers fixed rate (certainty over cost)',
  prefer_variable: 'Prefers variable rate (willing to accept rate fluctuation)',
  flexible: 'No strong rate preference (wants objective comparison)',
}

export const rateShortLabels: Record<UserGoals['rate_preference'], string> = {
  prefer_fixed: 'Prefer fixed',
  prefer_variable: 'Prefer variable',
  flexible: 'No preference',
}

export const riskLabels: Record<UserGoals['risk_tolerance'], string> = {
  conservative: 'Conservative — prioritises certainty',
  moderate: 'Moderate — balanced risk/reward',
  aggressive: 'Aggressive — willing to take rate risk for lower cost',
}

export const riskShortLabels: Record<UserGoals['risk_tolerance'], string> = {
  conservative: 'Conservative',
  moderate: 'Moderate',
  aggressive: 'Aggressive',
}

export const sellLabels: Record<UserGoals['sell_timeline'], string> = {
  within_2_years: 'Plans to sell within 2 years — portability and break penalty urgency',
  '3_to_5_years': 'Plans to sell in 3–5 years — medium-term horizon',
  '5_plus_years': 'Plans to stay 5+ years — long-term rate strategy matters',
  no_plans_to_sell: 'No plans to sell — long-term equity building',
}

export const sellShortLabels: Record<UserGoals['sell_timeline'], string> = {
  within_2_years: 'Selling within 2 years',
  '3_to_5_years': 'Selling in 3–5 years',
  '5_plus_years': 'Staying 5+ years',
  no_plans_to_sell: 'No plans to sell',
}
