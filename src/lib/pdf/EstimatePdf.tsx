import path from 'node:path'
import { Document, Font, Page, Polygon, StyleSheet, Svg, Text, View } from '@react-pdf/renderer'
import { BRAND_TEAL, MONOGRAM_SHAPES, MONOGRAM_VIEWBOX } from '@/lib/brand'

const fontDir = path.join(process.cwd(), 'src/lib/pdf/fonts')
// The built-in PDF fonts have no Arabic glyphs; IBM Plex Sans Arabic covers Arabic and Latin.
Font.register({ family: 'PlexArabic', src: path.join(fontDir, 'IBMPlexSansArabic_400Regular.ttf') })
Font.register({ family: 'PlexArabic-Bold', src: path.join(fontDir, 'IBMPlexSansArabic_700Bold.ttf') })
// Keep words whole: the default hyphenation is for European languages.
Font.registerHyphenationCallback((word) => [word])

export type EstimatePdfProps = {
  title: string
  generated: string
  site: { name: string; email: string; phone: string; url: string }
  inputsTitle: string
  inputs: { label: string; value: string }[]
  totalLabel: string
  total: string
  perM2?: string
  breakdownTitle: string
  breakdown: { code: string; label: string; value: string; color: string; share: number }[]
  notesTitle?: string
  notes?: string[]
  disclaimer: string
  sample?: string
  /** Right-to-left layout and the Arabic font. */
  rtl?: boolean
}

const teal = BRAND_TEAL
function makeStyles(rtl: boolean) {
  const regular = rtl ? 'PlexArabic' : 'Helvetica'
  const bold = rtl ? 'PlexArabic-Bold' : 'Helvetica-Bold'
  const row = rtl ? ('row-reverse' as const) : ('row' as const)
  const start = rtl ? ('right' as const) : ('left' as const)
  const end = rtl ? ('left' as const) : ('right' as const)
  return StyleSheet.create({
  page: { padding: 40, paddingBottom: 50, fontSize: 10, color: '#0f1720', fontFamily: regular, textAlign: start },
  head: { flexDirection: row, justifyContent: 'space-between', alignItems: 'center', borderBottom: `2 solid ${teal}`, paddingBottom: 14 },
  brand: { flexDirection: row, alignItems: 'center', gap: 8 },
  brandName: { fontFamily: 'Helvetica-Bold', fontSize: 13, letterSpacing: 2 },
  brandSub: { fontSize: 7, color: teal, letterSpacing: 2, fontFamily: 'Helvetica' },
  meta: { textAlign: end, fontSize: 8, color: '#55606e' },
  h1: { fontFamily: bold, fontSize: 20, marginTop: 20 },
  generated: { fontSize: 8, color: '#55606e', marginTop: 4 },
  sample: { marginTop: 10, padding: 6, fontSize: 8, color: '#8a5a00', backgroundColor: '#fff6dc', borderRadius: 4 },
  section: { marginTop: 16 },
  h2: { fontFamily: bold, fontSize: 9, letterSpacing: rtl ? 0 : 1.5, color: teal, marginBottom: 8, textTransform: 'uppercase' },
  row: { flexDirection: row, borderBottom: '0.5 solid #dde3ea', paddingVertical: 4 },
  label: { width: '40%', color: '#55606e' },
  value: { width: '60%', fontFamily: bold },
  totalBox: { marginTop: 16, padding: 14, backgroundColor: '#e8f5f7', borderRadius: 8, ...(rtl ? { borderRight: `4 solid ${teal}` } : { borderLeft: `4 solid ${teal}` }) },
  totalLabel: { fontSize: 9, color: teal, fontFamily: bold, textTransform: 'uppercase', letterSpacing: rtl ? 0 : 1.2 },
  total: { fontSize: 22, fontFamily: bold, marginTop: 6 },
  perM2: { fontSize: 9, color: '#55606e', marginTop: 3 },
  bRow: { marginBottom: 6 },
  bTop: { flexDirection: row, justifyContent: 'space-between', marginBottom: 3 },
  bar: { height: 4, backgroundColor: '#eef1f4', borderRadius: 2, flexDirection: row },
  note: { flexDirection: row, gap: 6, marginBottom: 4 },
  disclaimer: { marginTop: 16, padding: 10, fontSize: 8, lineHeight: 1.5, color: '#55606e', border: '0.5 solid #dde3ea', borderRadius: 6 },
  foot: { position: 'absolute', bottom: 26, left: 44, right: 44, flexDirection: row, justifyContent: 'space-between', fontSize: 7.5, color: '#8b95a1' },
  })
}

export function EstimatePdf(p: EstimatePdfProps) {
  const s = makeStyles(Boolean(p.rtl))
  const max = Math.max(...p.breakdown.map((b) => b.share), 0.0001)
  return (
    <Document title={p.title} author={p.site.name} creator={p.site.name} language={p.rtl ? 'ar' : 'en'}>
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View style={s.brand}>
            <Svg viewBox={MONOGRAM_VIEWBOX} style={{ width: 46, height: 20 }}>
              {MONOGRAM_SHAPES.map((pts) => (
                <Polygon key={pts} points={pts} fill={teal} />
              ))}
            </Svg>
            <View>
              <Text style={s.brandName}>KEM</Text>
              <Text style={s.brandSub}>ENGINEERING</Text>
            </View>
          </View>
          <View style={s.meta}>
            <Text>{p.site.email}</Text>
            <Text>{p.site.phone}</Text>
            <Text>{p.site.url}</Text>
          </View>
        </View>

        <Text style={s.h1}>{p.title}</Text>
        <Text style={s.generated}>{p.generated}</Text>
        {p.sample && <Text style={s.sample}>{p.sample}</Text>}

        <View style={s.section}>
          <Text style={s.h2}>{p.inputsTitle}</Text>
          {p.inputs.map((i) => (
            <View key={i.label} style={s.row}>
              <Text style={s.label}>{i.label}</Text>
              <Text style={s.value}>{i.value}</Text>
            </View>
          ))}
        </View>

        <View style={s.totalBox}>
          <Text style={s.totalLabel}>{p.totalLabel}</Text>
          <Text style={s.total}>{p.total}</Text>
          {p.perM2 && <Text style={s.perM2}>{p.perM2}</Text>}
        </View>

        <View style={s.section}>
          <Text style={s.h2}>{p.breakdownTitle}</Text>
          {p.breakdown.map((b) => (
            <View key={b.code} style={s.bRow} wrap={false}>
              <View style={s.bTop}>
                <Text>
                  <Text style={{ fontFamily: p.rtl ? 'PlexArabic-Bold' : 'Helvetica-Bold', color: b.color }}>{b.code}</Text>  {b.label}
                </Text>
                <Text>{b.value}</Text>
              </View>
              <View style={s.bar}>
                <View style={{ height: 4, borderRadius: 2, width: `${(b.share / max) * 100}%`, backgroundColor: b.color }} />
              </View>
            </View>
          ))}
        </View>

        {p.notes && p.notes.length > 0 && (
          <View style={s.section} wrap={false}>
            <Text style={s.h2}>{p.notesTitle}</Text>
            {p.notes.map((n) => (
              <View key={n} style={s.note}>
                <Text style={{ color: teal }}>•</Text>
                <Text>{n}</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={s.disclaimer} wrap={false}>
          {p.disclaimer}
        </Text>

        <View style={s.foot} fixed>
          <Text>{p.site.name}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
