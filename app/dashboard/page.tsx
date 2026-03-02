'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { loadMortgage, clearMortgage, loadGoals } from '@/lib/mortgage-store'
import ReadinessScoreCard from '@/components/dashboard/ReadinessScore'
import RenewalCountdown from '@/components/dashboard/RenewalCountdown'
import MortgageSummary from '@/components/dashboard/MortgageSummary'
import RatePanel from '@/components/dashboard/RatePanel'
import RenewalTimeline from '@/components/dashboard/RenewalTimeline'
import FinePrintAlerts from '@/components/dashboard/FinePrintAlerts'
import ResponsibilityBoundary from '@/components/dashboard/ResponsibilityBoundary'
import AmortizationChart from '@/components/dashboard/AmortizationChart'
import EquityPanel from '@/components/dashboard/EquityPanel'
import TotalInterestCallout from '@/components/dashboard/TotalInterestCallout'
import CurrentPaymentSplit from '@/components/dashboard/CurrentPaymentSplit'
import ScenarioPanel from '@/components/scenario/ScenarioPanel'
import WizardNav from '@/components/dashboard/WizardNav'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import type { MortgageData, BoCRateData, ReadinessScore, RateContext, UserGoals } from '@/types/mortgage'

type LoadState = 'loading' | 'ready' | 'error'

export default function DashboardPage() {
  const router = useRouter()
  const [mortgage, setMortgage] = useState<MortgageData | null>(null)
  const [boc, setBoc] = useState<BoCRateData | null>(null)
  const [readiness, setReadiness] = useState<ReadinessScore | null>(null)
  const [rateContext, setRateContext] = useState<RateContext | null>(null)
  const [goals, setGoals] = useState<UserGoals | null>(null)
  const [state, setState] = useState<LoadState>('loading')
  const [loadingStep, setLoadingStep] = useState('Loading your mortgage...')
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1)

  useEffect(() => {
    const data = loadMortgage()
    if (!data) {
      router.replace('/intake')
      return
    }
    setMortgage(data)
    const userGoals = loadGoals()
    setGoals(userGoals)
    loadDashboard(data, userGoals)
  }, [router])

  async function loadDashboard(mortgageData: MortgageData, userGoals: UserGoals | null) {
    try {
      setLoadingStep('Fetching live market rates...')
      const bocRes = await fetch('/api/boc-rate')
      if (!bocRes.ok) throw new Error('Failed to fetch rates')
      const bocData: BoCRateData = await bocRes.json()
      setBoc(bocData)

      // Call 2 and Call 3 fire in parallel
      setLoadingStep('Analysing your renewal position and building your action plan...')
      const [scoreRes, contextRes] = await Promise.all([
        fetch('/api/renewal-score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mortgage: mortgageData, boc: bocData, goals: userGoals }),
        }),
        fetch('/api/rate-context', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mortgage: mortgageData, boc: bocData }),
        }),
      ])

      if (!scoreRes.ok) {
        const body = await scoreRes.json().catch(() => ({}))
        // Insufficient data — send back to intake with a helpful message
        if (scoreRes.status === 400) {
          clearMortgage()
          router.replace('/intake?error=' + encodeURIComponent(body?.error ?? 'Not enough mortgage data extracted. Please enter your details manually.'))
          return
        }
        throw new Error(body?.error ?? 'Failed to generate score')
      }
      const scoreData: ReadinessScore = await scoreRes.json()
      setReadiness(scoreData)

      // Rate context failure is non-fatal — panel still renders without AI blurb
      if (contextRes.ok) {
        const contextData: RateContext = await contextRes.json()
        setRateContext(contextData)
      }

      setState('ready')
    } catch (err) {
      console.error('Dashboard load error:', err)
      setState('error')
    }
  }

  function handleReset() {
    clearMortgage()
    router.push('/intake')
  }

  function handleStepSelect(s: number) {
    setWizardStep(Math.max(1, Math.min(3, s)) as 1 | 2 | 3)
  }

  if (state === 'loading') {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="inline-block w-6 h-6 border-2 border-[#349b5a] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-zinc-400 animate-pulse">{loadingStep}</p>
        </div>
      </main>
    )
  }

  if (state === 'error') {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <p className="text-red-400 text-sm">Something went wrong loading your dashboard.</p>
          <button
            onClick={handleReset}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-sm text-white hover:bg-zinc-700"
          >
            Start over
          </button>
        </div>
      </main>
    )
  }

  if (!mortgage || !boc) return null

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Demo mode banner */}
      {mortgage.is_demo && (
        <div className="bg-amber-950 border-b border-amber-800 px-6 py-2 flex items-center justify-center gap-2">
          <span className="text-xs text-amber-400 font-medium">Demo mode</span>
          <span className="text-xs text-amber-600">·</span>
          <span className="text-xs text-amber-600">Sample mortgage profile loaded. Your data is not stored.</span>
        </div>
      )}

      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between">
        <div>
          <button
            onClick={() => { clearMortgage(); router.push('/') }}
            className="text-2xl font-semibold tracking-tight hover:opacity-70 transition-opacity cursor-pointer"
          >
            Rate<span className="text-[#349b5a]">Radar</span>
          </button>
        </div>
        <div className="flex items-center gap-4">
<button
            onClick={handleReset}
            className="text-xs text-zinc-400 hover:text-zinc-400 transition-colors"
          >
            Reset
          </button>
        </div>
      </header>

      {/* Wizard layout */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <WizardNav
            step={wizardStep}
            totalSteps={3}
            stepLabels={['Your Situation', 'The Market', 'Your Action Plan']}
            onStepSelect={handleStepSelect}
          />
        </div>

        <div key={wizardStep} className="animate-fade-in mt-5">
          {/* Step 1 — Your Situation (single column, no sidebar) */}
          {wizardStep === 1 && (
            <div className="max-w-3xl mx-auto grid grid-cols-[3fr_1fr] gap-5">
              {/* Row 0: mortgage details left, renewal countdown right */}
              <MortgageSummary mortgage={mortgage} />
              <RenewalCountdown termEndDate={mortgage.term_end_date} />

              {/* Row 1: total interest hook */}
              <div className="col-span-2">
                <TotalInterestCallout mortgage={mortgage} />
              </div>

              {/* Row 2: current payment split */}
              <div className="col-span-2">
                <CurrentPaymentSplit mortgage={mortgage} />
              </div>

              {/* Row 3: equity left, amortization right — 50:50 */}
              {mortgage.property_value_cad ? (
                <div className="col-span-2 grid grid-cols-2 gap-5">
                  <EquityPanel mortgage={mortgage} />
                  <AmortizationChart mortgage={mortgage} />
                </div>
              ) : (
                <div className="col-span-2">
                  <AmortizationChart mortgage={mortgage} />
                </div>
              )}

              {/* Row 4: fine print full width */}
              {mortgage.contract_flags.length > 0 && (
                <div className="col-span-2">
                  <FinePrintAlerts flags={mortgage.contract_flags} />
                </div>
              )}
            </div>
          )}

          {/* Step 2 — The Market (with sidebar) */}
          {wizardStep === 2 && (
            <div className="flex gap-5 items-start">
              <DashboardSidebar mortgage={mortgage} goals={goals} />
              <div className="flex-1 min-w-0 space-y-5">
                <RatePanel boc={boc} rateContext={rateContext} />
                <RenewalTimeline termEndDate={mortgage.term_end_date} boc={boc} />
              </div>
            </div>
          )}

          {/* Step 3 — Your Action Plan (with sidebar) */}
          {wizardStep === 3 && (
            <div className="flex gap-5 items-start">
              <DashboardSidebar mortgage={mortgage} goals={goals} />
              <div className="flex-1 min-w-0 space-y-5">
                {readiness && <ReadinessScoreCard data={readiness} goals={goals} />}
                {readiness && (
                  <ResponsibilityBoundary mortgage={mortgage} readiness={readiness} boc={boc} />
                )}
                <ScenarioPanel mortgage={mortgage} boc={boc} goals={goals} />
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
