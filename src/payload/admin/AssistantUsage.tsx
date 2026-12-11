import type { UIFieldServerProps } from 'payload'

/** This month's assistant usage against the limit, shown on the assistant settings page. */
export async function AssistantUsage({ payload }: UIFieldServerProps) {
  const month = new Date().toISOString().slice(0, 7)
  const [usage, settings] = await Promise.all([
    payload.find({ collection: 'assistant-usage', where: { month: { equals: month } }, limit: 1, depth: 0 }),
    payload.findGlobal({ slug: 'assistant-settings', depth: 0 }),
  ])
  const doc = usage.docs[0]
  const cost = doc?.costUsd ?? 0
  const limit = settings.monthlyLimitUsd ?? 50
  const share = limit > 0 ? Math.min(100, (cost / limit) * 100) : 100
  return (
    <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: '16px 20px', margin: '8px 0 24px' }}>
      <strong>This month ({month})</strong>
      <p style={{ margin: '8px 0' }}>
        {doc?.requests ?? 0} answers · ${cost.toFixed(2)} of ${limit.toFixed(2)} used
      </p>
      <div style={{ height: 8, borderRadius: 4, background: 'var(--theme-elevation-100)', overflow: 'hidden' }}>
        <div style={{ width: `${share}%`, height: '100%', background: share >= 100 ? '#ef4444' : share >= 80 ? '#f59e0b' : '#177e8d' }} />
      </div>
      <p style={{ margin: '8px 0 0', color: 'var(--theme-elevation-500)', fontSize: 13 }}>
        Set a matching spend limit in KEM&apos;s Anthropic Console account as a second safeguard.
      </p>
    </div>
  )
}
