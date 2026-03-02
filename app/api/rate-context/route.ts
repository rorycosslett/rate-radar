import { NextResponse } from 'next/server'
import { anthropic, parseJsonResponse, MODEL, MAX_TOKENS } from '@/lib/claude-client'
import type { BoCRateData, MortgageData, RateContext } from '@/types/mortgage'
import { monthsUntil } from '@/lib/mortgage-math'

const SYSTEM_PROMPT = `You are a Canadian mortgage rate environment analyst.

Return ONLY valid JSON — no prose, no markdown, no explanation.

The JSON must have this exact shape:
{
  "interpretation": "string (exactly 2 sentences, max 40 words total)",
  "timing_signal": "act_now" | "watch" | "wait",
  "timing_rationale": "string (max 20 words)",
  "next_decision_date": "string"
}

Timing signal guidance:
- "act_now": renewal is within 90 days OR bond yields rising fast (locking now protects against increases)
- "watch": renewal is 90-150 days away AND rates are uncertain or flat
- "wait": renewal is >150 days away AND bond yields trending down (more savings likely ahead)

Rules:
- Base interpretation on the actual numbers provided — no generic advice
- Speak directly to the borrower's rate type (fixed vs variable) and months to renewal
- Do not recommend specific lenders or products
- Be explicit that the timing signal is a directional guide, not financial advice`

export async function POST(req: Request) {
  try {
    const { mortgage, boc }: { mortgage: MortgageData; boc: BoCRateData } = await req.json()

    const monthsToRenewal = monthsUntil(mortgage.term_end_date)

    const rateTypeLabel = mortgage.rate_type === 'split' && mortgage.split_details
      ? `split (${mortgage.split_details.fixed_portion_pct}% fixed at ${mortgage.split_details.fixed_rate_percent}% / ${100 - mortgage.split_details.fixed_portion_pct}% variable at ${mortgage.split_details.variable_rate_percent}%)`
      : mortgage.rate_type

    const contextBlock = `
BORROWER CONTEXT:
- Rate type: ${rateTypeLabel}
- Current rate: ${mortgage.current_rate_percent}% (blended)
- Months to renewal: ${monthsToRenewal}
- Term end date: ${mortgage.term_end_date}

CURRENT RATE ENVIRONMENT:
- BoC overnight rate: ${boc.overnight_rate}%
- Prime rate: ${boc.prime_rate}%
- Big 6 average 5-year fixed: ${boc.avg_5yr_fixed}%
- Best variable rate: ${boc.best_variable}%
- 5-year GoC bond yield: ${boc.bond_yield_5yr}% (trending ${boc.bond_yield_direction})
- Last BoC decision: ${boc.last_decision_date}
- Next BoC decision: ${boc.next_decision_date}

Today: ${new Date().toISOString().split('T')[0]}
`

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Analyse this rate environment and return the JSON:\n${contextBlock}`,
        },
      ],
    })

    const responseText = message.content[0].type === 'text' ? message.content[0].text : ''
    const result = parseJsonResponse<RateContext>(responseText)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Rate context error:', error)
    return NextResponse.json({ error: 'Failed to generate rate context' }, { status: 500 })
  }
}
