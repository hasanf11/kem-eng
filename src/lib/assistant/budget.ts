import 'server-only'
import type { Payload } from 'payload'

/** Price per million tokens. Unknown models are charged at the highest rate listed, so the limit errs on the safe side. */
const prices: Record<string, { input: number; output: number }> = {
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-sonnet-5': { input: 2, output: 10 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-opus-5': { input: 5, output: 25 },
}
const highest = { input: 5, output: 25 }

export type Usage = {
  input_tokens: number
  output_tokens: number
  cache_creation_input_tokens?: number | null
  cache_read_input_tokens?: number | null
}

export function costOf(model: string, usage: Usage) {
  const p = prices[model] ?? highest
  const input = usage.input_tokens + (usage.cache_creation_input_tokens ?? 0) * 1.25 + (usage.cache_read_input_tokens ?? 0) * 0.1
  return (input * p.input + usage.output_tokens * p.output) / 1_000_000
}

export const currentMonth = () => new Date().toISOString().slice(0, 7)

export type AssistantConfig = { enabled: boolean; monthlyLimitUsd: number; messagesPerVisitor: number; notes: string }

export async function getAssistantConfig(payload: Payload): Promise<AssistantConfig> {
  const s = (await payload.findGlobal({ slug: 'assistant-settings', depth: 0 })) as Partial<AssistantConfig> & { enabled?: boolean | null }
  return {
    enabled: s.enabled !== false,
    monthlyLimitUsd: typeof s.monthlyLimitUsd === 'number' ? s.monthlyLimitUsd : 50,
    messagesPerVisitor: typeof s.messagesPerVisitor === 'number' ? s.messagesPerVisitor : 30,
    notes: typeof s.notes === 'string' ? s.notes.slice(0, 4000) : '',
  }
}

export async function monthUsage(payload: Payload, month = currentMonth()) {
  const res = await payload.find({ collection: 'assistant-usage', where: { month: { equals: month } }, limit: 1, depth: 0 })
  return res.docs[0] ?? null
}

/** Adds one answer's usage to this month's totals. */
export async function recordUsage(payload: Payload, model: string, usage: Usage) {
  const month = currentMonth()
  const cost = costOf(model, usage)
  const input = usage.input_tokens + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0)
  const existing = await monthUsage(payload, month)
  if (existing) {
    await payload.update({
      collection: 'assistant-usage',
      id: existing.id,
      data: {
        requests: (existing.requests ?? 0) + 1,
        inputTokens: (existing.inputTokens ?? 0) + input,
        outputTokens: (existing.outputTokens ?? 0) + usage.output_tokens,
        costUsd: Math.round(((existing.costUsd ?? 0) + cost) * 10000) / 10000,
      },
    })
  } else {
    await payload.create({
      collection: 'assistant-usage',
      data: { month, requests: 1, inputTokens: input, outputTokens: usage.output_tokens, costUsd: Math.round(cost * 10000) / 10000 },
    })
  }
}

/** Whether to show the assistant on the website: configured with a key and not switched off in the admin. */
export async function assistantShown() {
  if (!process.env.ANTHROPIC_API_KEY) return false
  try {
    const { getPayloadClient } = await import('@/lib/server/payload')
    const payload = await getPayloadClient()
    // While the site is being built there is no database; pages refresh once settings are read.
    return payload ? (await getAssistantConfig(payload)).enabled : true
  } catch {
    return false
  }
}
