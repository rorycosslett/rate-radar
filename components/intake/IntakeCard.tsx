'use client'

import { useState } from 'react'
import ManualForm from './ManualForm'
import DocumentUpload from './DocumentUpload'
import type { MortgageData } from '@/types/mortgage'

// Demo profile — hardcoded for video recording
const DEMO_PROFILE: MortgageData = {
  is_demo: true,
  borrower_name: 'Alex Morgan',
  property_value_cad: 650000,
  lender: 'TD Bank',
  current_rate_percent: 5.14,
  rate_type: 'fixed',
  term_end_date: '2026-08-01',
  remaining_balance_cad: 480000,
  monthly_payment_cad: 2890,
  amortization_years_remaining: 22,
  payment_frequency: 'accelerated_biweekly',
  prepayment_annual_percent: 15,
  contract_flags: [
    {
      clause:
        'This mortgage contains a bona fide sale clause. The borrower may only discharge this mortgage upon the bona fide sale of the property. Early discharge for the purpose of refinancing with another lender is not permitted during the term.',
      risk_level: 'high',
      plain_english:
        'You cannot switch lenders or refinance until term end unless you sell your home — you are locked in.',
      estimated_cost_cad: null,
    },
    {
      clause:
        'Any early repayment will be subject to an Interest Rate Differential (IRD) penalty calculated using the posted rate at the time of origination minus our current posted rate, multiplied by the remaining principal and time remaining.',
      risk_level: 'high',
      plain_english:
        'IRD uses posted rates, not discounted rates — your penalty could be thousands more than standard calculations suggest.',
      estimated_cost_cad: null,
    },
  ],
}

interface IntakeCardProps {
  onComplete: (data: MortgageData) => void
  initialError?: string | null
}

export default function IntakeCard({ onComplete, initialError }: IntakeCardProps) {
  const [tab, setTab] = useState<'document' | 'manual'>('document')
  const [isLoading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(initialError ?? null)

  function handleManualSubmit(data: MortgageData) {
    setLoading(true)
    onComplete(data)
  }

  function handleParsed(data: MortgageData) {
    setLoading(false)
    onComplete(data)
  }

  function loadDemo() {
    onComplete(DEMO_PROFILE)
  }

  const tabClass = (active: boolean) =>
    `flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
      active
        ? 'border-[#349b5a] text-white'
        : 'border-transparent text-zinc-500 hover:text-zinc-300'
    }`

  return (
    <div className="w-full max-w-lg mx-auto">
<div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-white">Rate<span className="text-[#349b5a]">Radar</span></h1>
            <p className="text-sm text-zinc-400 mt-1">
              Mortgage renewal intelligence and advice.
              <br />
              Upload your mortgage details below to access your AI-powered insights.
            </p>
          </div>
          {/* Demo shortcut — small, unobtrusive */}
          <button
            onClick={loadDemo}
            className="shrink-0 ml-4 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-500 hover:border-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Try a sample profile
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex mb-6 border-b border-zinc-800">
          <button className={tabClass(tab === 'document')} onClick={() => setTab('document')}>
            Upload renewal notice
          </button>
          <button className={tabClass(tab === 'manual')} onClick={() => setTab('manual')}>
            Enter manually
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-950 border border-red-800 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        {tab === 'document' ? (
          <DocumentUpload
            onParsed={handleParsed}
            isLoading={isLoading}
            setLoading={setLoading}
            setError={setError}
          />
        ) : (
          <ManualForm onSubmit={handleManualSubmit} isLoading={isLoading} />
        )}
      </div>

      <p className="mt-4 text-center text-xs text-zinc-400">
        Your data stays in your browser. Nothing is stored on our servers.
      </p>
    </div>
  )
}
