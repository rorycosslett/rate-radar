import { NextResponse } from 'next/server'
import { anthropic, parseJsonResponse, MODEL, MAX_TOKENS } from '@/lib/claude-client'
import type { MortgageData } from '@/types/mortgage'

const SYSTEM_PROMPT = `You are a Canadian mortgage document analyser. Your job is to:
1. Extract structured data from mortgage documents
2. Identify contractual risks that could affect switching lenders or refinancing

Return ONLY valid JSON — no prose, no markdown, no explanation.

The JSON must have this exact shape:
{
  "lender": string | null,
  "borrower_name": string | null,
  "current_rate_percent": number | null,
  "rate_type": "fixed" | "variable" | "split" | null,
  "split_details": { "fixed_rate_percent": number, "variable_rate_percent": number, "fixed_portion_pct": number } | null,
  "term_end_date": "YYYY-MM-DD" | null,
  "remaining_balance_cad": number | null,
  "monthly_payment_cad": number | null,
  "amortization_years_remaining": number | null,
  "property_value_cad": number | null,
  "cmhc_insured": boolean | null,
  "cmhc_premium_cad": number | null,
  "original_ltv_percent": number | null,
  "payment_frequency": "monthly" | "biweekly" | "accelerated_biweekly" | "weekly" | null,
  "prepayment_annual_percent": number | null,
  "contract_flags": [
    {
      "clause": "exact quoted text from the document",
      "risk_level": "high" | "medium" | "low",
      "plain_english": "what this means in plain English, max 30 words",
      "estimated_cost_cad": number | null
    }
  ]
}

For contract_flags, look specifically for:
- Bona Fide Sale Clauses (high risk — prevents switching without selling the home)
- Non-standard IRD penalty calculations (high risk — can cost thousands more than standard)
- Reinvestment fees charged on top of IRD (medium risk)
- Compounding frequency clauses that differ from semi-annual (medium risk)
- Prepayment restriction clauses (low-medium risk)
- Auto-renewal clauses that renew at the lender's posted rate without borrower action (medium risk — borrower may be auto-enrolled at an unfavourable rate)
- Non-transferability clauses that prevent switching to another lender via a standard switch (medium risk — full discharge and requalification required)

Rules:
- Only quote clauses that are actually present in the document text
- Do not invent or hallucinate contract_flags
- If a field cannot be determined from the document, set it to null
- contract_flags can be an empty array if no risks are found
- For dates, convert to YYYY-MM-DD format regardless of how they appear in the document
- For amortization stated as years and months (e.g. "24 years, 6 months"), convert to a decimal number (e.g. 24.5)
- For variable rate mortgages, use the effective rate (Prime minus the discount = actual rate paid), NOT the stated nominal/posted rate. If both a nominal and effective rate appear, always use the effective rate.
- For split mortgages (combined fixed and variable portions): set rate_type to "split", populate split_details with each portion's rate and the fixed portion percentage (0–100), and compute current_rate_percent as the weighted blended rate: (fixed_rate_percent × fixed_portion_pct/100) + (variable_rate_percent × (1 - fixed_portion_pct/100))
- If a document explicitly states an estimated prepayment penalty amount in dollars, set that amount as estimated_cost_cad on the relevant contract_flag (do not leave it null)
- Extract the borrower's name if clearly stated. Set to null if only a generic salutation like "Valued Customer" is present
- For payment_frequency: look for terms like "bi-weekly", "biweekly", "accelerated bi-weekly", "weekly", "monthly". Map "accelerated bi-weekly" or "accelerated biweekly" to "accelerated_biweekly", "bi-weekly" or "biweekly" (without accelerated) to "biweekly", "weekly" to "weekly", "monthly" to "monthly". Set to null if not stated.
- For prepayment_annual_percent: look for phrases like "15% annual prepayment privilege", "lump sum prepayment up to 20% of the original principal", "prepay up to X%". Extract the percentage number only (not a dollar amount). Set to null if not found.`

export async function POST(req: Request) {
  try {
    const { text } = await req.json()

    if (!text || typeof text !== 'string' || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Document text is required (minimum 20 characters)' },
        { status: 400 }
      )
    }

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Please analyse this mortgage document and return the structured JSON:\n\n${text.slice(0, 8000)}`,
        },
      ],
    })

    const responseText = message.content[0].type === 'text' ? message.content[0].text : ''
    const parsed = parseJsonResponse<MortgageData>(responseText)

    // Ensure contract_flags is always an array
    if (!Array.isArray(parsed.contract_flags)) {
      parsed.contract_flags = []
    }

    return NextResponse.json(parsed)
  } catch (error) {
    console.error('Document parse error:', error)
    return NextResponse.json(
      { error: 'Failed to parse document. Please try entering your details manually.' },
      { status: 500 }
    )
  }
}
