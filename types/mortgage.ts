// Core mortgage data — populated by manual form or document parser
export interface MortgageData {
  lender: string
  current_rate_percent: number
  rate_type: 'fixed' | 'variable' | 'split'
  term_end_date: string // ISO date string YYYY-MM-DD
  remaining_balance_cad: number
  monthly_payment_cad: number
  amortization_years_remaining: number
  contract_flags: ContractFlag[]
  // Split mortgage breakdown — populated when rate_type === 'split'
  split_details?: {
    fixed_rate_percent: number
    variable_rate_percent: number
    fixed_portion_pct: number // 0–100, percentage of balance that is fixed
  }
  property_value_cad?: number
  mortgage_start_date?: string // ISO date string YYYY-MM-DD
  borrower_name?: string
  cmhc_insured?: boolean
  cmhc_premium_cad?: number
  original_ltv_percent?: number
  payment_frequency?: 'monthly' | 'biweekly' | 'accelerated_biweekly' | 'weekly'
  prepayment_annual_percent?: number // e.g. 15 = "15% lump sum annually"
  is_demo?: boolean
}

// Contract risk flags surfaced by the document parser
export interface ContractFlag {
  clause: string        // Exact quoted text from the document
  risk_level: 'high' | 'medium' | 'low'
  plain_english: string // Human-readable explanation
  estimated_cost_cad: number | null
}

// BoC rate data fetched from the Valet API
export interface BoCRateData {
  overnight_rate: number
  prime_rate: number    // overnight + 2.2 (standard spread)
  avg_5yr_fixed: number // hardcoded reasonable estimate — updated manually
  best_variable: number // prime - 0.9 (typical broker discount)
  bond_yield_5yr: number
  bond_yield_direction: 'up' | 'down' | 'flat'
  last_updated: string  // ISO date string
  next_decision_date: string
  last_decision_date: string
}

// One item in the AI-generated 4-week action plan
export interface RecommendedAction {
  week: number                      // 1–4
  action: string                    // max 20 words, imperative voice
  owner: 'human' | 'ai_assisted'   // who is responsible for this action
}

// Output of Call 2 — Renewal Readiness Score
export interface ReadinessScore {
  score: number           // 0–100
  score_label: 'critical' | 'action_required' | 'on_track' | 'excellent'
  insights: string[]      // 3–5 specific, numbered insight strings
  recommended_actions: RecommendedAction[]  // 4-week action plan with owner labels
}

// Output of Call 3 — Rate Environment + Timing Signal
export interface RateContext {
  interpretation: string  // 2 sentences, max 40 words
  timing_signal: 'act_now' | 'watch' | 'wait'
  timing_rationale: string // max 20 words
  next_decision_date: string
}

// Output of Call 4 — Scenario Modeller
export interface ScenarioResult {
  summary: string               // max 25 words
  monthly_payment_change_cad: number  // positive = increase
  lifetime_interest_delta_cad: number
  key_tradeoffs: string[]       // 3 items
  what_to_watch: string         // max 20 words
  confidence: 'high' | 'medium' | 'low'
  human_anchor: string | null   // real-world cost comparison, null if delta < $2000
}

// Full dashboard state — stored in sessionStorage
export interface DashboardState {
  mortgage: MortgageData
  boc: BoCRateData
  readiness: ReadinessScore | null
  rateContext: RateContext | null
}

// User-stated goals — captured by the pre-intake quiz
export interface UserGoals {
  sell_timeline: 'within_2_years' | '3_to_5_years' | '5_plus_years' | 'no_plans_to_sell'
  mortgage_goal: 'pay_off_fastest' | 'reduce_monthly_payments' | 'access_equity' | 'minimise_penalties'
  rate_preference: 'prefer_fixed' | 'prefer_variable' | 'flexible'
  risk_tolerance: 'conservative' | 'moderate' | 'aggressive'
}
