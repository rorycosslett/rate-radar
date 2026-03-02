import { NextResponse } from 'next/server'
import { anthropic, parseJsonResponse, MODEL } from '@/lib/claude-client'
import { monthsUntil, estimateIRDPenalty, monthlyPayment } from '@/lib/mortgage-math'
import { goalLabels, rateLabels, riskLabels, sellLabels } from '@/lib/goal-labels'
import type { MortgageData, BoCRateData, ReadinessScore, UserGoals } from '@/types/mortgage'

const SYSTEM_PROMPT = `You are a Canadian mortgage renewal analyst. Given mortgage data and current market rates, produce a personalized renewal readiness assessment.

Return ONLY valid JSON — no prose, no markdown, no explanation.

The JSON must have this exact shape:
{
  "score": number (0-100 integer),
  "score_label": "critical" | "action_required" | "on_track" | "excellent",
  "insights": ["string", "string", "string"],
  "recommended_actions": [
    { "week": 1, "action": "string", "owner": "human" | "ai_assisted" },
    { "week": 2, "action": "string", "owner": "human" | "ai_assisted" },
    { "week": 3, "action": "string", "owner": "human" | "ai_assisted" },
    { "week": 4, "action": "string", "owner": "human" | "ai_assisted" }
  ]
}

Score guidance:
- 0-25: critical — immediate action needed (e.g. renewal imminent with no plan, very unfavourable contract terms)
- 26-50: action_required — significant opportunity or risk to address in next 3 months
- 51-75: on_track — monitoring is appropriate, no urgent action
- 76-100: excellent — well positioned for renewal

Insights rules:
- Generate exactly 3-5 insight strings
- Each insight must be specific — include actual dollar amounts, percentages, or time periods
- Each insight must be under 35 words
- Do not recommend specific lenders or products
- Do not use generic advice — every insight must be specific to the numbers provided
- Factor in contract_flags: if a Bona Fide Sale Clause is present, note it explicitly and lower the score
- If prepayment_annual_percent is provided, include a specific insight about the lump sum dollar amount available this year and its estimated impact on interest savings or amortization reduction
- If payment_frequency is "accelerated_biweekly" or "weekly", note the amortization acceleration benefit compared to monthly payments
- Format numbers as Canadian dollars with commas (e.g. $8,200) or percentages (e.g. 5.14%)

Recommended actions rules:
- Generate exactly 4 actions, one per week, ordered by urgency
- Each action must be imperative voice, max 20 words, concrete and specific
- owner must be "ai_assisted" when the action involves: gathering rate quotes, running payment scenarios, reviewing contract clause details, calculating break penalties
- owner must be "human" when the action involves: deciding fixed vs variable, meeting with a broker, signing documents, assessing personal risk tolerance, deciding whether to sell
- Sequence actions logically: AI-assisted research tasks typically come before human decisions`

function buildGoalsBlock(goals: UserGoals | null | undefined): string {
  if (!goals) return 'USER GOALS: Not provided — generate balanced insights.'

  return `USER GOALS (use these to personalize which insights you emphasize):
- Sell timeline: ${sellLabels[goals.sell_timeline]}
- Primary mortgage goal: ${goalLabels[goals.mortgage_goal]}
- Rate preference: ${rateLabels[goals.rate_preference]}
- Risk tolerance: ${riskLabels[goals.risk_tolerance]}

GOAL-ALIGNMENT INSTRUCTION:
Weight your insights and recommended actions toward the user's stated goals above.
If their goal is "pay_off_fastest", foreground insights about accelerated payments and amortization reduction.
If their goal is "reduce_monthly_payments", foreground the monthly payment impact at renewal.
If their goal is "access_equity", note the LTV and refinancing headroom prominently.
If their goal is "minimise_penalties", highlight the IRD estimate and prepayment options.
If "prefer_fixed", frame timing advice around locking in certainty.
If "prefer_variable", frame timing advice around rate cut expectations.
Do not ignore other relevant insights — just sequence and frame them through the user's lens.`
}

export async function POST(req: Request) {
  try {
    const { mortgage, boc, goals }: { mortgage: MortgageData; boc: BoCRateData; goals?: UserGoals | null } = await req.json()

    // Require the minimum fields needed to generate a meaningful score
    if (
      mortgage.current_rate_percent == null ||
      mortgage.remaining_balance_cad == null ||
      mortgage.monthly_payment_cad == null ||
      mortgage.amortization_years_remaining == null ||
      mortgage.term_end_date == null
    ) {
      return NextResponse.json(
        { error: 'Not enough mortgage data to generate a score. Please enter your details manually.' },
        { status: 400 }
      )
    }

    // Pre-compute key numbers to inject into the prompt (more reliable than asking Claude to calculate)
    const monthsToRenewal = monthsUntil(mortgage.term_end_date)
    const daysToRenewal = Math.round(monthsToRenewal * 30.44)
    const rateDiff = mortgage.current_rate_percent - boc.avg_5yr_fixed
    const estimatedIRD = estimateIRDPenalty(
      mortgage.remaining_balance_cad,
      mortgage.current_rate_percent,
      boc.avg_5yr_fixed,
      monthsToRenewal
    )
    const currentPayment = mortgage.monthly_payment_cad
    const renewalPayment = monthlyPayment(
      mortgage.remaining_balance_cad,
      boc.avg_5yr_fixed,
      mortgage.amortization_years_remaining
    )
    const monthlySavingAtRenewal = currentPayment - renewalPayment

    const contractFlagsSummary =
      mortgage.contract_flags.length > 0
        ? mortgage.contract_flags
            .map(f => `[${f.risk_level.toUpperCase()}] ${f.plain_english}`)
            .join('\n')
        : 'None identified'

    const rateTypeLabel = mortgage.rate_type === 'split' && mortgage.split_details
      ? `split (${mortgage.split_details.fixed_portion_pct}% fixed at ${mortgage.split_details.fixed_rate_percent}% / ${100 - mortgage.split_details.fixed_portion_pct}% variable at ${mortgage.split_details.variable_rate_percent}%)`
      : mortgage.rate_type

    const contextBlock = `
MORTGAGE DATA:
- Lender: ${mortgage.lender}
- Current rate: ${mortgage.current_rate_percent}% blended (${rateTypeLabel})
- Remaining balance: $${mortgage.remaining_balance_cad.toLocaleString('en-CA')}
- Monthly payment: $${mortgage.monthly_payment_cad.toLocaleString('en-CA')}
- Term end date: ${mortgage.term_end_date}
- Months to renewal: ${monthsToRenewal} (${daysToRenewal} days)
- Amortization remaining: ${mortgage.amortization_years_remaining} years
- Payment frequency: ${mortgage.payment_frequency ?? 'monthly'}
- Annual prepayment privilege: ${mortgage.prepayment_annual_percent != null
    ? `${mortgage.prepayment_annual_percent}% = $${Math.round(mortgage.remaining_balance_cad * mortgage.prepayment_annual_percent / 100).toLocaleString('en-CA')} available this year`
    : 'not provided'}

CURRENT MARKET RATES:
- BoC overnight rate: ${boc.overnight_rate}%
- Prime rate: ${boc.prime_rate}%
- Big 6 average 5-year fixed: ${boc.avg_5yr_fixed}%
- Best variable rate: ${boc.best_variable}%
- 5-year bond yield: ${boc.bond_yield_5yr}% (trending ${boc.bond_yield_direction})

PRE-CALCULATED METRICS (use these in your insights):
- Rate differential vs market: ${rateDiff > 0 ? '+' : ''}${rateDiff.toFixed(2)}% ${rateDiff > 0 ? '(above market)' : '(below market)'}
- Estimated IRD penalty if breaking now: $${Math.round(estimatedIRD).toLocaleString('en-CA')} (simplified estimate)
- Projected monthly saving at renewal (if fixed): $${Math.round(monthlySavingAtRenewal).toLocaleString('en-CA')}/month
- Shopping window (90-120 days before renewal): ${monthsToRenewal <= 4 ? 'NOW — you are in the optimal window' : `approximately ${Math.max(0, monthsToRenewal - 4)} months away`}

CONTRACT FLAGS:
${contractFlagsSummary}

${buildGoalsBlock(goals)}

Today's date: ${new Date().toISOString().split('T')[0]}
`

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1500, // extended for recommended_actions array
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Assess this mortgage and return the readiness score JSON:\n${contextBlock}`,
        },
      ],
    })

    const responseText = message.content[0].type === 'text' ? message.content[0].text : ''
    const result = parseJsonResponse<ReadinessScore>(responseText)

    // Clamp score to valid range
    result.score = Math.max(0, Math.min(100, Math.round(result.score)))

    return NextResponse.json(result)
  } catch (error) {
    console.error('Renewal score error:', error)
    return NextResponse.json({ error: 'Failed to generate renewal score' }, { status: 500 })
  }
}
