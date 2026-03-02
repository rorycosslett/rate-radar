'use client'

import { useState } from 'react'

interface ScenarioInputProps {
  onSubmit: (question: string) => void
  disabled: boolean
  value: string
  onChange: (v: string) => void
}

export default function ScenarioInput({ onSubmit, disabled, value, onChange }: ScenarioInputProps) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && value.trim() && !disabled) {
      onSubmit(value.trim())
    }
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#349b5a] focus:outline-none focus:ring-1 focus:ring-[#349b5a] disabled:opacity-50"
        placeholder="Ask your own scenario question..."
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
      />
      <button
        onClick={() => value.trim() && onSubmit(value.trim())}
        disabled={disabled || !value.trim()}
        className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {disabled ? (
          <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          '→'
        )}
      </button>
    </div>
  )
}
