import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

// Parse Claude's response and enforce valid JSON output.
// Claude is instructed to return ONLY JSON — this strips any accidental prose wrapper.
export function parseJsonResponse<T>(text: string): T {
  const cleaned = text.trim()

  // Strip markdown code fences if present
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/)
  const jsonString = fenced ? fenced[1].trim() : cleaned

  try {
    return JSON.parse(jsonString) as T
  } catch {
    // Last-ditch: find the first { or [ and parse from there
    const start = jsonString.search(/[{[]/)
    if (start === -1) throw new Error(`No JSON found in response: ${jsonString.slice(0, 200)}`)
    return JSON.parse(jsonString.slice(start)) as T
  }
}

// Shared model config — change here to update all calls
export const MODEL = 'claude-sonnet-4-6'
export const MAX_TOKENS = 1024
