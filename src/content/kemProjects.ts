import type { DisciplineCode } from './disciplines'
import type { Project, ProjectStatus } from './projects'
import { showcase, showcaseImages } from './showcase'
import { showcaseSizes } from './showcaseSizes'
import type { LocalizedText } from './types'
import type { LocationKey, ProjectType } from '@/lib/calculators/rates'

type T = { en: string; ar: string; fr: string }

/** KEM's role on each project, as listed in its portfolio. */
const roles: Record<string, T> = {
  'Mechanical execution': { en: 'Mechanical execution', ar: 'تنفيذ الأعمال الميكانيكية', fr: 'Exécution mécanique' },
  'Mechanical design': { en: 'Mechanical design', ar: 'التصميم الميكانيكي', fr: 'Conception mécanique' },
  'Mechanical construction management': { en: 'Mechanical construction management', ar: 'إدارة تنفيذ الأعمال الميكانيكية', fr: 'Gestion des travaux mécaniques' },
  'Mechanical design and construction management': { en: 'Mechanical design and construction management', ar: 'التصميم الميكانيكي وإدارة التنفيذ', fr: 'Conception mécanique et gestion des travaux' },
  'Mechanical design and execution': { en: 'Mechanical design and execution', ar: 'التصميم والتنفيذ الميكانيكي', fr: 'Conception et exécution mécaniques' },
  'Mechanical execution and construction management': { en: 'Mechanical execution and construction management', ar: 'التنفيذ الميكانيكي وإدارة التنفيذ', fr: 'Exécution mécanique et gestion des travaux' },
  'Mechanical shop drawings': { en: 'Mechanical shop drawings', ar: 'المخططات التنفيذية الميكانيكية', fr: 'Plans d’exécution mécaniques' },
  'HVAC execution': { en: 'HVAC execution', ar: 'تنفيذ أعمال التكييف والتهوية', fr: 'Exécution CVC' },
  'MEP design': { en: 'MEP design', ar: 'التصميم الكهروميكانيكي', fr: 'Conception MEP' },
  'Full MEP design': { en: 'Full MEP design', ar: 'تصميم كهروميكانيكي كامل', fr: 'Conception MEP complète' },
  'MEP execution': { en: 'MEP execution', ar: 'تنفيذ الأعمال الكهروميكانيكية', fr: 'Exécution MEP' },
  'MEP design and execution': { en: 'MEP design and execution', ar: 'تصميم وتنفيذ الأعمال الكهروميكانيكية', fr: 'Conception et exécution MEP' },
  'MEP design and construction management': { en: 'MEP design and construction management', ar: 'التصميم الكهروميكانيكي وإدارة التنفيذ', fr: 'Conception MEP et gestion des travaux' },
}

/** The kind of building, as KEM's portfolio describes it, with the site's sector for filters. */
const kinds: Record<string, { sector: ProjectType; phrase: T }> = {
  Healthcare: { sector: 'hospital', phrase: { en: 'a healthcare project', ar: 'مشروع صحي', fr: 'un projet de santé' } },
  Hospitality: { sector: 'hotel', phrase: { en: 'a hospitality project', ar: 'مشروع ضيافة', fr: 'un projet hôtelier' } },
  'Hotel & mixed use': { sector: 'mixedUse', phrase: { en: 'a hotel and mixed-use project', ar: 'مشروع فندقي متعدد الاستخدامات', fr: 'un projet hôtelier à usage mixte' } },
  Education: { sector: 'education', phrase: { en: 'an education project', ar: 'مشروع تعليمي', fr: 'un projet d’enseignement' } },
  'Private residence': { sector: 'residential', phrase: { en: 'a private residence', ar: 'مسكن خاص', fr: 'une résidence privée' } },
  Villa: { sector: 'residential', phrase: { en: 'a private villa', ar: 'فيلا خاصة', fr: 'une villa privée' } },
  'Villa compound': { sector: 'residential', phrase: { en: 'a villa compound', ar: 'مجمّع فلل', fr: 'un ensemble de villas' } },
  Residential: { sector: 'residential', phrase: { en: 'a residential building', ar: 'مبنى سكني', fr: 'un immeuble résidentiel' } },
  Commercial: { sector: 'retail', phrase: { en: 'a commercial project', ar: 'مشروع تجاري', fr: 'un projet commercial' } },
  'Mixed-use': { sector: 'mixedUse', phrase: { en: 'a mixed-use project', ar: 'مشروع متعدد الاستخدامات', fr: 'un projet à usage mixte' } },
  'Office & mixed-use': { sector: 'mixedUse', phrase: { en: 'an office and mixed-use project', ar: 'مشروع مكاتب متعدد الاستخدامات', fr: 'un projet de bureaux à usage mixte' } },
}

const countries: Record<string, { text: T; region: LocationKey }> = {
  Lebanon: { text: { en: 'Lebanon', ar: 'لبنان', fr: 'Liban' }, region: 'lebanon' },
  Iraq: { text: { en: 'Iraq', ar: 'العراق', fr: 'Irak' }, region: 'gulf' },
  'DR Congo': { text: { en: 'DR Congo', ar: 'الكونغو الديمقراطية', fr: 'RD Congo' }, region: 'africa' },
  'South Sudan': { text: { en: 'South Sudan', ar: 'جنوب السودان', fr: 'Soudan du Sud' }, region: 'africa' },
  Ghana: { text: { en: 'Ghana', ar: 'غانا', fr: 'Ghana' }, region: 'africa' },
  'Côte d’Ivoire': { text: { en: 'Côte d’Ivoire', ar: 'ساحل العاج', fr: 'Côte d’Ivoire' }, region: 'africa' },
  Zambia: { text: { en: 'Zambia', ar: 'زامبيا', fr: 'Zambie' }, region: 'africa' },
  Mali: { text: { en: 'Mali', ar: 'مالي', fr: 'Mali' }, region: 'africa' },
}

const cities: Record<string, T> = {
  'South Lebanon': { en: 'South Lebanon', ar: 'جنوب لبنان', fr: 'Liban-Sud' },
  Basra: { en: 'Basra', ar: 'البصرة', fr: 'Bassorah' },
  Kinshasa: { en: 'Kinshasa', ar: 'كينشاسا', fr: 'Kinshasa' },
  Juba: { en: 'Juba', ar: 'جوبا', fr: 'Djouba' },
  Accra: { en: 'Accra', ar: 'أكرا', fr: 'Accra' },
  Abidjan: { en: 'Abidjan', ar: 'أبيدجان', fr: 'Abidjan' },
  'Greater Accra': { en: 'Greater Accra', ar: 'أكرا الكبرى', fr: 'Grand Accra' },
  Zibdine: { en: 'Zibdine', ar: 'زبدين', fr: 'Zibdine' },
  Peduase: { en: 'Peduase', ar: 'بيدواسي', fr: 'Peduase' },
  'Hamra, Beirut': { en: 'Hamra, Beirut', ar: 'الحمرا، بيروت', fr: 'Hamra, Beyrouth' },
  'Airport Residential, Accra': { en: 'Airport Residential, Accra', ar: 'Airport Residential، أكرا', fr: 'Airport Residential, Accra' },
  Lubumbashi: { en: 'Lubumbashi', ar: 'لوبومباشي', fr: 'Lubumbashi' },
  Beirut: { en: 'Beirut', ar: 'بيروت', fr: 'Beyrouth' },
  Bamako: { en: 'Bamako', ar: 'باماكو', fr: 'Bamako' },
  Zrariyeh: { en: 'Zrariyeh', ar: 'الزرارية', fr: 'Zrariyeh' },
  Ainata: { en: 'Ainata', ar: 'عيناثا', fr: 'Aïnata' },
  Ansar: { en: 'Ansar', ar: 'أنصار', fr: 'Ansar' },
  'Kaakayet Aljisr': { en: 'Kaakayet Aljisr', ar: 'قعقعية الجسر', fr: 'Kaakayet Aljisr' },
  'Al Nasrieh': { en: 'Al Nasrieh', ar: 'الناصرية', fr: 'Nassiriya' },
}

type Row = { name: string; city?: string; country: string; kind: string; year?: number; role?: string; featured?: boolean; status?: ProjectStatus }

/** KEM's portfolio, as listed by KEM. */
const rows: Row[] = [
  { name: 'Euphoria', city: 'Airport Residential, Accra', country: 'Ghana', kind: 'Mixed-use', role: 'MEP design', featured: true, status: 'design' },
  { name: 'Emilian Residence', city: 'Accra', country: 'Ghana', kind: 'Residential', year: 2026, role: 'MEP execution', status: 'construction' },
  { name: 'Prestige Mixed-Use Project', city: 'Accra', country: 'Ghana', kind: 'Mixed-use', year: 2025, role: 'Full MEP design', featured: true, status: 'design' },
  { name: 'Beyond Residence', city: 'Accra', country: 'Ghana', kind: 'Residential', year: 2024, role: 'MEP execution', status: 'construction' },
  { name: 'Trivium Residential Building', city: 'Abidjan', country: 'Côte d’Ivoire', kind: 'Residential', year: 2024, role: 'MEP design and construction management', status: 'construction' },
  { name: 'Kama Mixed-Use Project', city: 'Bamako', country: 'Mali', kind: 'Mixed-use', year: 2024, role: 'MEP design and construction management', status: 'construction' },
  { name: 'Saleh Villa', city: 'Zrariyeh', country: 'Lebanon', kind: 'Private residence', year: 2023, role: 'MEP design and execution' },
  { name: 'MK Residence', city: 'Ainata', country: 'Lebanon', kind: 'Private residence', year: 2023, role: 'MEP design and execution' },
  { name: 'GKL Residence', city: 'Accra', country: 'Ghana', kind: 'Residential', year: 2022, role: 'MEP design' },
  { name: 'G-Furniture Showroom', city: 'Lubumbashi', country: 'DR Congo', kind: 'Commercial', year: 2021, role: 'MEP design and construction management' },
  { name: 'Auto-Lubumbashi', city: 'Lubumbashi', country: 'DR Congo', kind: 'Commercial', year: 2021, role: 'MEP design and construction management' },
  { name: 'Fayyad Villa', city: 'Ansar', country: 'Lebanon', kind: 'Private residence', year: 2020, role: 'HVAC execution' },
  { name: 'Safa Villa', city: 'Zibdine', country: 'Lebanon', kind: 'Villa', year: 2020, role: 'MEP execution' },
  { name: 'Peduase Villa', city: 'Peduase', country: 'Ghana', kind: 'Villa', year: 2020, role: 'MEP execution' },
  { name: 'Sbeity Residence', city: 'Kaakayet Aljisr', country: 'Lebanon', kind: 'Private residence', year: 2018, role: 'MEP design and execution' },
  { name: 'Zambia Villas', country: 'Zambia', kind: 'Villa compound', year: 2018, role: 'Mechanical design' },
  { name: 'Green Island', city: 'Beirut', country: 'Lebanon', kind: 'Office & mixed-use', role: 'Mechanical shop drawings' },
  { name: 'Ridge Mixed Complex', city: 'Accra', country: 'Ghana', kind: 'Office & mixed-use', role: 'Mechanical design' },
  { name: 'Al Nasrieh Villas', city: 'Al Nasrieh', country: 'Iraq', kind: 'Villa compound', role: 'Mechanical design' },
  { name: 'Iris', city: 'Airport Residential, Accra', country: 'Ghana', kind: 'Residential', year: 2017, role: 'Mechanical execution and construction management' },
  { name: 'Perissac Shopping Mall & Hotel Apartments', city: 'Abidjan', country: 'Côte d’Ivoire', kind: 'Hotel & mixed use', year: 2017, role: 'Mechanical design' },
  { name: 'Medrar Medical Center', city: 'South Lebanon', country: 'Lebanon', kind: 'Healthcare', year: 2016, role: 'Mechanical execution', featured: true },
  { name: 'Kin Plaza Arjaan by Rotana', city: 'Kinshasa', country: 'DR Congo', kind: 'Hospitality', year: 2016, role: 'Mechanical construction management' },
  { name: 'Peduase Valley Resort', city: 'Peduase', country: 'Ghana', kind: 'Hospitality', year: 2016, role: 'Mechanical design and execution' },
  { name: 'Green Residence', city: 'Hamra, Beirut', country: 'Lebanon', kind: 'Residential', year: 2016, role: 'Mechanical design and construction management' },
  { name: 'Atlantic Tower', city: 'Accra', country: 'Ghana', kind: 'Hotel & mixed use', year: 2015, role: 'Mechanical design' },
  { name: 'Sky View', city: 'Juba', country: 'South Sudan', kind: 'Hospitality', year: 2014, role: 'Mechanical design and construction management' },
  { name: 'Internal Medical Center', city: 'Basra', country: 'Iraq', kind: 'Healthcare', year: 2012, role: 'Mechanical design' },
  { name: 'Fanaka University', city: 'Greater Accra', country: 'Ghana', kind: 'Education', year: 2012, role: 'Mechanical design' },
]

/** KEM was founded in this year; earlier projects are the earlier experience of its engineers. */
export const FOUNDED = 2018

/** Pictures from public/projects that belong to a portfolio project. */
const pictures: Record<string, string> = {
  euphoria: 'euphoria',
  iris: 'iris',
  'beyond-residence': 'beyond',
  'emilian-residence': 'emilian',
  'prestige-mixed-use-project': 'mixed-use-development',
  'trivium-residential-building': 'curved-balcony-tower',
  'gkl-residence': 'copper-tower',
  'fanaka-university': 'woven-facade-building',
  'kama-mixed-use-project': 'kama',
  'fayyad-villa': 'fayyad',
  'mk-residence': 'mk',
  'safa-villa': 'safa',
  'sbeity-residence': 'sbeity',
}

/** The portfolio project a picture folder belongs to. */
export const projectOfPictures = (folder: string) => Object.keys(pictures).find((slug) => pictures[slug] === folder)

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function disciplinesOf(role = ''): DisciplineCode[] {
  if (/MEP/.test(role)) return ['HV', 'PL', 'FF', 'EL', 'LC']
  if (/HVAC/.test(role)) return ['HV']
  if (/Mechanical/.test(role)) return ['HV', 'PL', 'FF']
  return []
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function summaryOf(r: Row): LocalizedText {
  const k = kinds[r.kind].phrase
  const place = { en: [r.city && cities[r.city].en, countries[r.country].text.en].filter(Boolean).join(', '), ar: [r.city && cities[r.city].ar, countries[r.country].text.ar].filter(Boolean).join('، '), fr: [r.city && cities[r.city].fr, countries[r.country].text.fr].filter(Boolean).join(', ') }
  if (!r.role) return { en: `${cap(k.en)} in ${place.en}.`, ar: `${k.ar} في ${place.ar}.`, fr: `${cap(k.fr)} (${place.fr}).` }
  const role = roles[r.role]
  return { en: `${role.en} for ${k.en} in ${place.en}.`, ar: `${role.ar} ل${k.ar} في ${place.ar}.`, fr: `${role.fr} pour ${k.fr} (${place.fr}).` }
}

export const kemProjects: Project[] = rows.map((r) => {
  const slug = slugify(r.name)
  const summary = summaryOf(r)
  const shots = pictures[slug] ? showcase.find((s) => s.slug === pictures[slug]) : undefined
  const images = shots ? showcaseImages(shots).map((url, i) => {
        const size = showcaseSizes[shots.slug]?.[i]
        return { url, alt: `${r.name} ${i + 1}`, width: size?.[0], height: size?.[1] }
      }) : []
  const earlier = !!r.year && r.year < FOUNDED
  return {
    slug,
    title: { en: r.name },
    sector: kinds[r.kind].sector,
    region: countries[r.country].region,
    country: countries[r.country].text,
    city: r.city ? cities[r.city] : { en: '' },
    year: r.year,
    status: r.status ?? 'completed',
    disciplines: disciplinesOf(r.role),
    services: r.role ? [roles[r.role]] : [],
    summary,
    description: [summary],
    highlights: [],
    cover: images[0] ?? null,
    gallery: images,
    videoUrl: shots?.video?.src ?? null,
    videoPoster: shots?.video?.poster ?? null,
    videoRatio: shots?.video?.ratio,
    featured: !!r.featured,
    earlier,
  }
})
