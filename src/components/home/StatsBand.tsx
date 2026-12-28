import { getTranslations } from 'next-intl/server'
import { getSite } from '@/lib/server/siteSettings'
import { StatValue } from '@/components/motion/StatValue'

export async function StatsBand() {
  const site = await getSite()
  const t = await getTranslations('home.stats')
  const stats = [
    { value: site.yearsExperience, suffix: '+', label: t('years') },
    { value: site.projectsCount, suffix: '+', label: t('projects') },
    { value: site.countriesCount, label: t('countries') },
    { value: site.disciplinesCount, label: t('disciplines') },
  ]
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line md:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col justify-between bg-night/90 p-6 sm:p-8">
          <dt className="text-xs uppercase tracking-[0.08em] text-mist lg:tracking-[0.18em] rtl:tracking-normal">{s.label}</dt>
          <dd className="mt-3 font-display text-4xl font-semibold text-white sm:text-5xl">
            <span dir="ltr" className="inline-block">
              <StatValue value={Number(s.value)} suffix={s.suffix} />
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
