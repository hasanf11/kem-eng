import type { IconName } from '@/components/ui/Icon'
export type ToolKey =
  | 'feeCalculator'
  | 'costCalculator'
  | 'checkDesign'
  | 'tenderEvaluation'
  | 'engineeringReport'
  | 'submittalsApproval'
  | 'portal'

export type ToolLink = { key: ToolKey; href: string; icon: IconName }

/** Client tools shown in the header's Tools menu, grouped as on the page. */
export const toolGroups: { group: 'estimate' | 'review' | 'clients'; items: ToolLink[] }[] = [
  {
    group: 'estimate',
    items: [
      { key: 'feeCalculator', href: '/tools/design-fee-calculator', icon: 'calculator' },
      { key: 'costCalculator', href: '/tools/construction-cost-calculator', icon: 'layers' },
    ],
  },
  {
    group: 'review',
    items: [
      { key: 'checkDesign', href: '/tools/check-my-design', icon: 'upload' },
      { key: 'tenderEvaluation', href: '/tools/tender-evaluation', icon: 'scale' },
      { key: 'engineeringReport', href: '/tools/independent-engineering-report', icon: 'report' },
      { key: 'submittalsApproval', href: '/tools/submittals-approval', icon: 'clipboard' },
    ],
  },
  { group: 'clients', items: [{ key: 'portal', href: '/portal/login', icon: 'lock' }] },
]
