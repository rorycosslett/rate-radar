'use client'

import { useState } from 'react'
import ScenarioChips from './ScenarioChips'
import ScenarioInput from './ScenarioInput'
import ScenarioResultCard from './ScenarioResult'
import type { MortgageData, BoCRateData, ScenarioResult, UserGoals } from '@/types/mortgage'

interface ScenarioPanelProps {
  mortgage: MortgageData
  boc: BoCRateData
  goals?: UserGoals | null
}

interface ScenarioEntry {
  question: string
  result: ScenarioResult
}

export default function ScenarioPanel({ mortgage, boc, goals }: ScenarioPanelProps) {
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<ScenarioEntry[]>([])

  async function runScenario(question: string) {
    setLoading(true)
    setError(null)
    setInputValue('')

    try {
      const res = await fetch('/api/scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mortgage, boc, question, goals: goals ?? null }),
      })
      if (!res.ok) throw new Error(`Scenario failed: ${res.status}`)
      const result: ScenarioResult = await res.json()
      // Prepend so newest is on top
      setResults(prev => [{ question, result }, ...prev])
    } catch {
      setError('Failed to model that scenario. Try rephrasing or try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 space-y-5 shadow-sm">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold text-white">Scenario Modeller</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Model "what if" questions about your renewal. Results use live market data.
        </p>
      </div>

      {/* Starter chips */}
      <ScenarioChips onSelect={runScenario} disabled={isLoading} />

      {/* Custom input */}
      <ScenarioInput
        onSubmit={runScenario}
        disabled={isLoading}
        value={inputValue}
        onChange={setInputValue}
      />

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center gap-3 rounded-lg bg-zinc-800 px-4 py-3">
          <div className="w-4 h-4 border-2 border-[#349b5a] border-t-transparent rounded-full animate-spin shrink-0" />
          <p className="text-sm text-zinc-400">Modelling your scenario...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-950 border border-red-900 px-3 py-2">
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}

      {/* Results — newest first */}
      {results.length > 0 && (
        <div className="space-y-4">
          {results.map((entry, i) => (
            <ScenarioResultCard key={i} question={entry.question} result={entry.result} goals={goals} />
          ))}
        </div>
      )}
    </div>
  )
}
