import { NextResponse } from 'next/server'
import { anthropic, parseJsonResponse, MODEL, MAX_TOKENS } from '@/lib/claude-client'
import { monthlyPayment, totalInterest, monthsUntil } from '@/lib/mortgage-math'
import type { MortgageData, BoCRateData, ScenarioResult, UserGoals } from '@/types/mortgage'

const SYSTEM_PROMPT = `You are a Canadian mortgage scenario modelling tool. Given a borrower's mortgage data, current market rates, and a specific question, run the scenario and return structured JSON.

Return ONLY valid JSON — no prose, no markdown, no explanation.

The JSON must have this exact shape:
{
  "summary": "string (max 25 words — the single most important finding)",
  "monthly_payment_change_cad": number (positive = payment increases, negative = payment decreases),
  "lifetime_interest_delta_cad": number (positive = more interest paid, negative = interest saved),
  "key_tradeoffs": ["string", "string", "string"] (exactly 3 items, each under 25 words),
  "what_to_watch": "string (max 20 words — the one thing to monitor)",
  "confidence": "high" | "medium" | "low",
  "human_anchor": "string | null"
}

Confidence guidance:
- "high": straightforward calculation with known inputs (e.g. fixed rate comparison, amortization change)
- "medium": involves assumptions about future rates or market conditions
- "low": highly speculative or depends on unknown personal factors

human_anchor rules:
- Only include if |lifetime_interest_delta_cad| > 2000
- Express the saving or cost in relatable Canadian terms
- Use: grocery spend ~$800/month for family of four, RESP max $2,500/year, avg Toronto rent ~$2,400/month
- Format: "The $X,XXX you'd save is roughly equivalent to [relatable thing]."
- Set to null if delta is under $2,000 or immaterial

Canadian mortgage math rules:
- Semi-annual compounding (Canadian Interest Act)
- Use pre-computed metrics provided — do not recalculate from scratch
- IRD estimates are simplified; note this in key_tradeoffs if relevant
- Do not recommend specific lenders or products`

export async function POST(req: Request) {
  try {
    const {
      mortgage,
      boc,
      question,
      goals,
    }: { mortgage: MortgageData; boc: BoCRateData; question: string; goals?: UserGoals | null } = await req.json()

    if (!question || typeof question !== 'string') {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 })
    }

    const monthsToRenewal = monthsUntil(mortgage.term_end_date)

    // Pre-compute baseline numbers to ground Claude's output
    const currentPayment = mortgage.monthly_payment_cad
    const currentTotalInterest = totalInterest(
      mortgage.remaining_balance_cad,
      mortgage.current_rate_percent,
      mortgage.amortization_years_remaining
    )
    const renewalFixedPayment = monthlyPayment(
      mortgage.remaining_balance_cad,
      boc.avg_5yr_fixed,
      mortgage.amortization_years_remaining
    )
    const renewalVariablePayment = monthlyPayment(
      mortgage.remaining_balance_cad,
      boc.best_variable,
      mortgage.amortization_years_remaining
    )
    const fixedTotalInterest = totalInterest(
      mortgage.remaining_balance_cad,
      boc.avg_5yr_fixed,
      mortgage.amortization_years_remaining
    )
    const variableTotalInterest = totalInterest(
      mortgage.remaining_balance_cad,
      boc.best_variable,
      mortgage.amortization_years_remaining
    )

    const rateTypeLabel = mortgage.rate_type === 'split' && mortgage.split_details
      ? `split (${mortgage.split_details.fixed_portion_pct}% fixed at ${mortgage.split_details.fixed_rate_percent}% / ${100 - mortgage.split_details.fixed_portion_pct}% variable at ${mortgage.split_details.variable_rate_percent}%)`
      : mortgage.rate_type

    const goalsBlock = goals ? `
USER GOALS:
- Primary goal: ${goals.mortgage_goal}
- Rate preference: ${goals.rate_preference}
- Risk tolerance: ${goals.risk_tolerance}
- Sell timeline: ${goals.sell_timeline}
Frame your "what_to_watch" and key_tradeoffs through this user's stated goals where relevant.` : ''

    const contextBlock = `
BORROWER'S MORTGAGE:
- Lender: ${mortgage.lender}
- Current rate: ${mortgage.current_rate_percent}% blended (${rateTypeLabel})
- Balance: $${mortgage.remaining_balance_cad.toLocaleString('en-CA')}
- Monthly payment: $${currentPayment.toLocaleString('en-CA')}
- Amortization remaining: ${mortgage.amortization_years_remaining} years
- Months to renewal: ${monthsToRenewal}

CURRENT MARKET RATES:
- Prime rate: ${boc.prime_rate}%
- Big 6 avg 5-year fixed: ${boc.avg_5yr_fixed}%
- Best variable: ${boc.best_variable}% (prime − 0.90)
- 5-year bond yield: ${boc.bond_yield_5yr}% (${boc.bond_yield_direction})

PRE-COMPUTED BASELINE METRICS (use these, do not recalculate):
- Current monthly payment: $${Math.round(currentPayment).toLocaleString('en-CA')}
- Payment at renewal (Big 6 fixed): $${Math.round(renewalFixedPayment).toLocaleString('en-CA')}
- Payment at renewal (best variable): $${Math.round(renewalVariablePayment).toLocaleString('en-CA')}
- Remaining lifetime interest at current rate: $${Math.round(currentTotalInterest).toLocaleString('en-CA')}
- Lifetime interest at Big 6 fixed: $${Math.round(fixedTotalInterest).toLocaleString('en-CA')}
- Lifetime interest at best variable: $${Math.round(variableTotalInterest).toLocaleString('en-CA')}
- Fixed vs variable lifetime saving: $${Math.round(fixedTotalInterest - variableTotalInterest).toLocaleString('en-CA')} ${fixedTotalInterest > variableTotalInterest ? '(variable saves more)' : '(fixed saves more)'}
${goalsBlock}
SCENARIO QUESTION: "${question}"

Model this specific scenario using the pre-computed metrics above. Return the JSON with monthly_payment_change_cad relative to the borrower's CURRENT monthly payment of $${Math.round(currentPayment).toLocaleString('en-CA')}.`

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: contextBlock }],
    })

    const responseText = message.content[0].type === 'text' ? message.content[0].text : ''
    const result = parseJsonResponse<ScenarioResult>(responseText)

    // Ensure key_tradeoffs is always exactly 3 items
    if (!Array.isArray(result.key_tradeoffs)) result.key_tradeoffs = []
    while (result.key_tradeoffs.length < 3) result.key_tradeoffs.push('—')
    result.key_tradeoffs = result.key_tradeoffs.slice(0, 3)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Scenario error:', error)
    return NextResponse.json({ error: 'Failed to model scenario' }, { status: 500 })
  }
}
