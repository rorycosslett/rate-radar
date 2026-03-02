import type { MortgageData, DashboardState, UserGoals } from '@/types/mortgage'

const MORTGAGE_KEY = 'mm_mortgage'
const DASHBOARD_KEY = 'mm_dashboard'
const GOALS_KEY = 'mm_goals'

// MortgageData persistence — written on intake, read on dashboard load
export function saveMortgage(data: MortgageData): void {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(MORTGAGE_KEY, JSON.stringify(data))
}

export function loadMortgage(): MortgageData | null {
  if (typeof window === 'undefined') return null
  const raw = sessionStorage.getItem(MORTGAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as MortgageData
  } catch {
    return null
  }
}

export function clearMortgage(): void {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem(MORTGAGE_KEY)
  sessionStorage.removeItem(DASHBOARD_KEY)
  sessionStorage.removeItem(GOALS_KEY)
}

// Full dashboard state — written after AI calls resolve, read for display
export function saveDashboardState(state: DashboardState): void {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(DASHBOARD_KEY, JSON.stringify(state))
}

export function loadDashboardState(): DashboardState | null {
  if (typeof window === 'undefined') return null
  const raw = sessionStorage.getItem(DASHBOARD_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as DashboardState
  } catch {
    return null
  }
}

export function hasMortgageData(): boolean {
  if (typeof window === 'undefined') return false
  return sessionStorage.getItem(MORTGAGE_KEY) !== null
}

// UserGoals persistence — written on quiz completion, read on dashboard and API calls
export function saveGoals(goals: UserGoals): void {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(GOALS_KEY, JSON.stringify(goals))
}

export function loadGoals(): UserGoals | null {
  if (typeof window === 'undefined') return null
  const raw = sessionStorage.getItem(GOALS_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as UserGoals
  } catch {
    return null
  }
}

export function hasGoals(): boolean {
  if (typeof window === 'undefined') return false
  return sessionStorage.getItem(GOALS_KEY) !== null
}
