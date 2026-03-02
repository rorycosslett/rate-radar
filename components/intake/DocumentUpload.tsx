'use client'

import { useState, useRef } from 'react'
import type { MortgageData } from '@/types/mortgage'

interface DocumentUploadProps {
  onParsed: (data: MortgageData) => void
  isLoading: boolean
  setLoading: (v: boolean) => void
  setError: (v: string | null) => void
}

export default function DocumentUpload({ onParsed, isLoading, setLoading, setError }: DocumentUploadProps) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<'upload' | 'paste'>('paste')
  const fileRef = useRef<HTMLInputElement>(null)

  async function parseDocument(content: string) {
    if (content.trim().length > 8000) {
      setError('Document is too long (maximum 8,000 characters). Try pasting a shorter excerpt.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/parse-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: content }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error ?? `Parse failed: ${res.status}`)
      }
      const data: MortgageData = await res.json()
      onParsed(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document parsing failed. Try entering details manually.')
      setLoading(false)
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const content = await file.text()
    await parseDocument(content)
  }

  async function handlePaste() {
    if (!text.trim()) return
    await parseDocument(text)
  }

  const textareaClass =
    'w-full rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#349b5a] focus:outline-none focus:ring-1 focus:ring-[#349b5a] resize-none'

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setMode('paste')}
          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            mode === 'paste'
              ? 'bg-zinc-700 text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          Paste text
        </button>
        <button
          onClick={() => setMode('upload')}
          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            mode === 'upload'
              ? 'bg-zinc-700 text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          Upload file
        </button>
      </div>

      {mode === 'paste' ? (
        <>
          <textarea
            rows={8}
            className={textareaClass}
            placeholder="Paste your mortgage renewal notice, annual statement, or mortgage agreement text here..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <button
            onClick={handlePaste}
            disabled={isLoading || !text.trim()}
            className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Analysing your mortgage...' : 'Analyse Document'}
          </button>
        </>
      ) : (
        <>
          <div
            onClick={() => fileRef.current?.click()}
            className="cursor-pointer rounded-lg border-2 border-dashed border-zinc-700 p-8 text-center hover:border-zinc-500 transition-colors"
          >
            <div className="text-3xl mb-2">📄</div>
            <p className="text-sm text-zinc-400">
              Click to upload a mortgage statement
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              .txt, .pdf text layer (not scanned images)
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.pdf,.doc,.docx"
            className="hidden"
            onChange={handleFile}
          />
          {isLoading && (
            <p className="text-center text-sm text-zinc-400 animate-pulse">
              Analysing your mortgage...
            </p>
          )}
        </>
      )}
    </div>
  )
}
