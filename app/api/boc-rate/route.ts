import { NextResponse } from 'next/server'
import { fetchBoCRates } from '@/lib/boc-client'

export async function GET() {
  try {
    const rates = await fetchBoCRates()
    return NextResponse.json(rates)
  } catch (error) {
    console.error('BoC rate fetch failed:', error)
    // Return sensible fallback values so the UI doesn't break
    return NextResponse.json(
      {
        overnight_rate: 3.0,
        prime_rate: 5.2,
        avg_5yr_fixed: 4.59,
        best_variable: 4.3,
        bond_yield_5yr: 3.2,
        bond_yield_direction: 'flat',
        last_updated: new Date().toLocaleDateString('en-CA'),
        next_decision_date: '2026-03-12',
        last_decision_date: '2026-01-29',
      },
      { status: 200 }
    )
  }
}
