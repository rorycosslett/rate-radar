'use client'

import { Fragment } from 'react'

interface WizardNavProps {
  step: number
  totalSteps: number
  stepLabels: string[]
  onStepSelect: (step: number) => void
}

export default function WizardNav({ step, totalSteps, stepLabels, onStepSelect }: WizardNavProps) {
  return (
    <div className="space-y-5">
      {/* Step indicators */}
      <div className="relative flex items-start justify-center">
        {stepLabels.map((label, i) => {
          const stepNum = i + 1
          const isActive = stepNum === step
          const isPast = stepNum < step
          const connectorCompleted = stepNum <= step

          return (
            <Fragment key={stepNum}>
              {i > 0 && (
                <div className={`flex-1 h-px self-start mt-5 transition-colors ${
                  connectorCompleted ? 'bg-[#349b5a]/40' : 'bg-zinc-800'
                }`} />
              )}
              <button
                onClick={() => onStepSelect(stepNum)}
                className="relative z-10 flex flex-col items-center gap-2 w-32 group cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold transition-colors ${
                  isActive
                    ? 'bg-[#349b5a] text-white'
                    : isPast
                    ? 'bg-[#349b5a]/20 text-[#349b5a] group-hover:bg-[#349b5a]/40'
                    : 'bg-zinc-800 text-zinc-400 group-hover:bg-zinc-700 group-hover:text-zinc-400'
                }`}>
                  {stepNum}
                </div>
                <span className={`text-sm font-semibold text-center transition-colors ${
                  isActive ? 'text-white' : isPast ? 'text-[#349b5a]' : 'text-zinc-400 group-hover:text-zinc-400'
                }`}>
                  {label}
                </span>
              </button>
            </Fragment>
          )
        })}
      </div>

      {/* Prev / Next */}
      <div className="flex justify-between items-center">
        {step > 1 && (
          <button
            onClick={() => onStepSelect(step - 1)}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
          >
            ← Previous
          </button>
        )}
        {step === 1 && <span />}
        {step < totalSteps && (
          <button
            onClick={() => onStepSelect(step + 1)}
            className="text-xs font-medium text-[#349b5a] hover:text-[#4ab872] transition-colors cursor-pointer"
          >
            Next →
          </button>
        )}
      </div>
    </div>
  )
}
