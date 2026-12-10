import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { routing } from '@/i18n/routing'
import { getAssistantConfig, monthUsage, recordUsage } from '@/lib/assistant/budget'
import { systemPrompt } from '@/lib/assistant/prompt'
import { getPayloadClient } from '@/lib/server/payload'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { getSite } from '@/lib/server/siteSettings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5'
const languages = { en: 'English', ar: 'Arabic', fr: 'French' } as const

const body = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(40),
  locale: z.enum(routing.locales).default('en'),
  path: z.string().max(200).optional(),
})

export type AssistantEvent = { t: 'text'; v: string } | { t: 'done' } | { t: 'error'; reason: 'busy' | 'refused' | 'failed' }
type Unavailable = 'off' | 'limit' | 'rateLimited' | 'invalid'

const unavailable = (reason: Unavailable, status: number) => NextResponse.json({ ok: false, reason }, { status })

/** Streams an answer from the website assistant as newline-delimited JSON events. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return unavailable('invalid', 400)
  const { locale, path } = parsed.data
  // Last turns only, starting with a visitor message; long histories cost more without helping.
  let history = parsed.data.messages.slice(-12)
  while (history.length && history[0].role !== 'user') history = history.slice(1)
  if (!history.length || history[history.length - 1].role !== 'user') return unavailable('invalid', 400)
  if (history[history.length - 1].content.length > 1500) return unavailable('invalid', 400)

  const payload = await getPayloadClient()
  if (!process.env.ANTHROPIC_API_KEY || !payload) return unavailable('off', 503)
  const config = await getAssistantConfig(payload)
  if (!config.enabled) return unavailable('off', 503)

  const ip = clientIp(req)
  const burst = rateLimit(`ai:m:${ip}`, 6, 60 * 1000)
  const daily = rateLimit(`ai:d:${ip}`, config.messagesPerVisitor, 24 * 60 * 60 * 1000)
  if (!burst.ok || !daily.ok) return unavailable('rateLimited', 429)

  const usage = await monthUsage(payload)
  if ((usage?.costUsd ?? 0) >= config.monthlyLimitUsd) return unavailable('limit', 503)

  const site = await getSite()
  const client = new Anthropic()
  const encoder = new TextEncoder()
  // The answer is finished even if the visitor leaves, so its usage is always counted.
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, e: AssistantEvent) => {
    try {
      controller.enqueue(encoder.encode(JSON.stringify(e) + '\n'))
    } catch {}
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const answer = client.beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 4000,
            betas: ['server-side-fallback-2026-07-01'],
            fallbacks: 'default',
            output_config: { effort: 'low' },
            system: [{ type: 'text', text: systemPrompt(site, config.notes), cache_control: { type: 'ephemeral' } }],
            messages: [
              ...history.map((m) => ({ role: m.role, content: m.content })),
              {
                role: 'system' as const,
                content: `Reply in ${languages[locale]} unless the visitor writes in another of English, Arabic or French.${path ? ` The visitor is on the page ${path}.` : ''}`,
              },
            ],
          },
        )
        for await (const event of answer) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') send(controller, { t: 'text', v: event.delta.text })
        }
        const final = await answer.finalMessage()
        await recordUsage(payload, final.model || MODEL, final.usage).catch((err) => console.error('[assistant] usage not recorded', err))
        send(controller, final.stop_reason === 'refusal' ? { t: 'error', reason: 'refused' } : { t: 'done' })
      } catch (err) {
        console.error('[assistant]', err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err)
        const busy = err instanceof Anthropic.RateLimitError || (err instanceof Anthropic.APIError && (err.status === 529 || err.status === 503))
        send(controller, { t: 'error', reason: busy ? 'busy' : 'failed' })
      } finally {
        try {
          controller.close()
        } catch {}
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  })
}
