'use client'

const STARTER_QUESTIONS = [
  'Should I lock in now or wait for the next BoC decision?',
  'Compare 25-year vs 20-year amortization',
  'What happens if rates rise 1% after I renew?',
  'Compare locking in now vs waiting 3 months',
]

interface ScenarioChipsProps {
  onSelect: (question: string) => void
  disabled: boolean
}

export default function ScenarioChips({ onSelect, disabled }: ScenarioChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {STARTER_QUESTIONS.map(q => (
        <button
          key={q}
          onClick={() => onSelect(q)}
          disabled={disabled}
          className="rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:border-[#349b5a] hover:bg-zinc-700 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {q}
        </button>
      ))}
    </div>
  )
}
