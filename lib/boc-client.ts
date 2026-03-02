import type { BoCRateData } from '@/types/mortgage'

// BoC Valet API series codes
const BOC_OVERNIGHT_SERIES = 'V39079'    // Target for the overnight rate
const BOC_PRIME_SERIES = 'V80691311'     // Prime rate (chartered banks)
const BOC_BOND_5YR_SERIES = 'BD.CDN.5YR.DQ.YLD' // 5-year GoC benchmark bond yield

const VALET_BASE = 'https://www.bankofcanada.ca/valet/observations'

// Hardcoded BoC decision dates for 2025–2026 (update as needed)
const BOC_DECISION_DATES = [
  '2026-01-29',
  '2026-03-12',
  '2026-04-16',
  '2026-06-04',
  '2026-07-15',
  '2026-09-09',
  '2026-10-28',
  '2026-12-09',
]

function getNextDecisionDate(): string {
  const today = new Date().toISOString().split('T')[0]
  return BOC_DECISION_DATES.find(d => d > today) ?? BOC_DECISION_DATES[BOC_DECISION_DATES.length - 1]
}

function getLastDecisionDate(): string {
  const today = new Date().toISOString().split('T')[0]
  const past = BOC_DECISION_DATES.filter(d => d <= today)
  return past.length > 0 ? past[past.length - 1] : BOC_DECISION_DATES[0]
}

interface ValetObservation {
  d: string
  [key: string]: { v: string } | string
}

async function fetchSeries(series: string, count = 10): Promise<{ date: string; value: number }[]> {
  const url = `${VALET_BASE}/${series}/json?recent=${count}`
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`BoC API error for ${series}: ${res.status}`)
  const data = await res.json()
  const obs: ValetObservation[] = data.observations ?? []
  return obs
    .map(o => ({ date: o.d as string, value: parseFloat((o[series] as { v: string }).v) }))
    .filter(o => !isNaN(o.value))
}

function getBondDirection(observations: { date: string; value: number }[]): 'up' | 'down' | 'flat' {
  if (observations.length < 2) return 'flat'
  const recent = observations[observations.length - 1].value
  const prior = observations[observations.length - 6]?.value ?? observations[0].value
  const delta = recent - prior
  if (delta > 0.1) return 'up'
  if (delta < -0.1) return 'down'
  return 'flat'
}

export async function fetchBoCRates(): Promise<BoCRateData> {
  const [overnightObs, primeObs, bondObs] = await Promise.all([
    fetchSeries(BOC_OVERNIGHT_SERIES, 5),
    fetchSeries(BOC_PRIME_SERIES, 5),
    fetchSeries(BOC_BOND_5YR_SERIES, 10),
  ])

  const overnight = overnightObs[overnightObs.length - 1]?.value ?? 2.25
  const prime = primeObs[primeObs.length - 1]?.value ?? 4.45
  const bond5yr = bondObs[bondObs.length - 1]?.value ?? 3.2
  const bondDirection = getBondDirection(bondObs)

  return {
    overnight_rate: overnight,
    prime_rate: prime,
    avg_5yr_fixed: 4.59,    // Big 6 posted average — update manually for demo
    best_variable: parseFloat((prime - 0.9).toFixed(2)), // prime - 0.9 typical discount
    bond_yield_5yr: bond5yr,
    bond_yield_direction: bondDirection,
    last_updated: new Date().toLocaleDateString('en-CA'),
    next_decision_date: getNextDecisionDate(),
    last_decision_date: getLastDecisionDate(),
  }
}
