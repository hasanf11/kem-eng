import { renderToBuffer } from '@react-pdf/renderer'
import { getTranslations } from 'next-intl/server'
import { NextResponse } from 'next/server'
import { disciplineByCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { hasLocale } from 'next-intl'
import { routing } from '@/i18n/routing'
import { estimateConstruction, estimateDesignFee, formatMoney } from '@/lib/calculators/estimate'
import { getRates } from '@/lib/calculators/getRates'
import { parseCostQuery, parseFeeQuery } from '@/lib/calculators/params'
import { EstimatePdf, type EstimatePdfProps } from '@/lib/pdf/EstimatePdf'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { getSite } from '@/lib/server/siteSettings'

export const runtime = 'nodejs'

/** Calculator results as a branded A4 PDF. */
export async function GET(req: Request) {
  const site = await getSite()
  const limit = rateLimit(`pdf:${clientIp(req)}`, 20, 10 * 60 * 1000)
  if (!limit.ok) return NextResponse.json({ ok: false, error: 'rateLimited' }, { status: 429 })

  const q = new URL(req.url).searchParams
  const kind = q.get('kind')
  const requested = q.get('locale') ?? 'en'
  // The built-in PDF fonts have no Arabic glyphs, so Arabic requests get the English document.
  const locale = hasLocale(routing.locales, requested) && requested !== 'ar' ? requested : 'en'
  const t = await getTranslations({ locale, namespace: 'calc' })
  const { rates, sample } = await getRates()
  const money = (v: number) => formatMoney(v, rates.currency, locale)
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date())
  const base = {
    generated: t('generated', { date }),
    site: { name: site.name, email: site.email, phone: site.phone, url: site.url.replace(/^https?:\/\//, '') },
    inputsTitle: t('inputs'),
    breakdownTitle: t('byDiscipline'),
    disclaimer: t('disclaimer'),
    sample: sample ? t('sampleRates') : undefined,
  }

  let doc: EstimatePdfProps
  if (kind === 'fee') {
    const input = parseFeeQuery(q)
    const r = estimateDesignFee(rates, input)
    doc = {
      ...base,
      title: t('feeCalc.pdfTitle'),
      inputs: [
        { label: t('projectType'), value: t(`types.${input.type}`) },
        { label: t('area'), value: `${input.area.toLocaleString('en')} m²` },
        { label: t('location'), value: t(`locations.${input.location}`) },
        { label: t('scope'), value: t(`scopes.${input.scope}`) },
        { label: t('disciplines'), value: input.disciplines.join(', ') },
      ],
      totalLabel: t('feeRange'),
      total: `${money(r.total.low)} – ${money(r.total.high)}`,
      perM2: `${money(r.total.low / input.area)} – ${money(r.total.high / input.area)} ${t('perM2')}`,
      breakdown: r.byDiscipline.map((d) => ({
        code: d.code,
        label: tr(disciplineByCode[d.code].name, locale),
        color: disciplineByCode[d.code].color,
        share: d.range.high,
        value: `${money(d.range.low)} – ${money(d.range.high)}`,
      })),
      notesTitle: t('feeCalc.includedTitle'),
      notes: t.raw(`feeCalc.includes.${input.scope}`) as string[],
    }
  } else if (kind === 'cost') {
    const input = parseCostQuery(q)
    const r = estimateConstruction(rates, input)
    doc = {
      ...base,
      title: t('costCalc.pdfTitle'),
      inputs: [
        { label: t('projectType'), value: t(`types.${input.type}`) },
        { label: t('area'), value: `${input.area.toLocaleString('en')} m²` },
        { label: t('location'), value: t(`locations.${input.location}`) },
        { label: t('spec'), value: t(`specs.${input.spec}`) },
        { label: t('disciplines'), value: input.disciplines.join(', ') },
      ],
      totalLabel: t('costRange'),
      total: `${money(r.total.low)} – ${money(r.total.high)}`,
      perM2: `${money(r.perM2.low)} – ${money(r.perM2.high)} ${t('perM2')}`,
      breakdown: r.byDiscipline.map((d) => ({
        code: d.code,
        label: `${tr(disciplineByCode[d.code].name, locale)} · ${Math.round(d.share * 100)}%`,
        color: disciplineByCode[d.code].color,
        share: d.share,
        value: `${money(d.range.low)} – ${money(d.range.high)}`,
      })),
      notesTitle: t('costCalc.excludedTitle'),
      notes: t.raw('costCalc.excluded') as string[],
    }
  } else {
    return NextResponse.json({ ok: false, error: 'unknown' }, { status: 404 })
  }

  const pdf = await renderToBuffer(<EstimatePdf {...doc} />)
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="kem-${kind}-estimate.pdf"`,
      'cache-control': 'no-store',
    },
  })
}
