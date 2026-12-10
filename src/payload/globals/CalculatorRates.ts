import type { Field, GlobalConfig } from 'payload'
import { costDisciplines, defaultRates, projectTypes } from '@/lib/calculators/rates'
import { allow } from '../access'
import { refreshSite } from '../revalidate'

const typeLabels: Record<(typeof projectTypes)[number], string> = {
  residential: 'Residential',
  office: 'Office',
  hotel: 'Hotel',
  hospital: 'Hospital',
  retail: 'Retail',
  industrial: 'Industrial',
  education: 'Education',
  mixedUse: 'Mixed use',
}
const disciplineLabels: Record<(typeof costDisciplines)[number], string> = {
  HV: 'HVAC %',
  PL: 'Plumbing %',
  FF: 'Fire fighting %',
  EL: 'Electrical %',
  LC: 'Low current %',
  BM: 'BMS %',
  SP: 'Special systems %',
}

const percent = (n: number) => Math.round(n * 1000) / 10
const num = (name: string, label: string, defaultValue: number, extra: Partial<Field> = {}): Field =>
  ({ name, label, type: 'number', required: true, min: 0, defaultValue, admin: { width: '25%', step: 0.1 }, ...extra }) as Field

const typeGroup = (type: (typeof projectTypes)[number]): Field => ({
  name: type,
  label: typeLabels[type],
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        num('low', 'Cost per m² (low)', defaultRates.costPerM2[type].low),
        num('high', 'Cost per m² (high)', defaultRates.costPerM2[type].high),
      ],
    },
    {
      type: 'row',
      fields: costDisciplines.map((d) => num(d, disciplineLabels[d], percent(defaultRates.split[type][d]), { admin: { width: '14%', step: 0.5 } })),
    },
  ],
})

/** Rates behind the design fee and construction cost calculators. */
export const CalculatorRates: GlobalConfig = {
  slug: 'calculator-rates',
  label: 'Calculator rates',
  admin: {
    group: 'Website',
    description:
      'Figures behind the design fee and construction cost calculators. Discipline shares are percentages of the MEP cost and are scaled to 100% automatically.',
  },
  access: { read: allow('manager'), update: allow('manager') },
  hooks: { afterChange: [() => refreshSite()] },
  fields: [
    {
      name: 'confirmed',
      type: 'checkbox',
      label: 'These rates are confirmed by KEM',
      defaultValue: false,
      admin: { description: 'While unticked, the calculators show a "sample rates" badge.' },
    },
    { name: 'currency', type: 'text', required: true, defaultValue: defaultRates.currency, admin: { description: 'Three-letter code, for example USD.' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Construction cost',
          description: 'MEP supply and installation cost per m² in Lebanon at standard specification, and how it splits between disciplines.',
          fields: [{ name: 'types', type: 'group', label: false, fields: projectTypes.map(typeGroup) }],
        },
        {
          label: 'Factors',
          fields: [
            {
              name: 'location',
              type: 'group',
              label: 'Location factors',
              admin: { description: 'Multipliers on the Lebanon cost.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    num('lebanon', 'Lebanon', defaultRates.locationFactor.lebanon),
                    num('gulf', 'Gulf', defaultRates.locationFactor.gulf),
                    num('africa', 'Africa', defaultRates.locationFactor.africa),
                  ],
                },
              ],
            },
            {
              name: 'spec',
              type: 'group',
              label: 'Specification factors',
              fields: [
                {
                  type: 'row',
                  fields: [
                    num('standard', 'Standard', defaultRates.specFactor.standard),
                    num('premium', 'Premium', defaultRates.specFactor.premium),
                    num('luxury', 'Luxury', defaultRates.specFactor.luxury),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Design fee',
          fields: [
            {
              name: 'fee',
              type: 'group',
              label: 'Full design fee, % of MEP construction cost',
              fields: [
                {
                  type: 'row',
                  fields: [num('low', 'Low %', percent(defaultRates.feeRate.low)), num('high', 'High %', percent(defaultRates.feeRate.high))],
                },
              ],
            },
            {
              name: 'scope',
              type: 'group',
              label: 'Scope factors',
              admin: { description: 'Multipliers on the full design fee.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    num('concept', 'Concept', defaultRates.scopeFactor.concept),
                    num('full', 'Full design', defaultRates.scopeFactor.full),
                    num('fullBim', 'Full design + BIM', defaultRates.scopeFactor.fullBim),
                    num('fullSupervision', 'Design + supervision', defaultRates.scopeFactor.fullSupervision),
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                num('minimumFee', 'Minimum fee', defaultRates.minimumFee, { admin: { width: '50%' } }),
                num('minimumFeePerM2', 'Minimum fee per m²', defaultRates.minimumFeePerM2, { admin: { width: '50%', step: 0.1 } }),
              ],
            },
          ],
        },
      ],
    },
  ],
}
