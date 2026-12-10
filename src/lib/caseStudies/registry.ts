import { hospitalCaseStudy } from '@/content/caseStudies/hospital'
import { resortCaseStudy } from '@/content/caseStudies/resort'
import { towerCaseStudy } from '@/content/caseStudies/tower'
import type { CaseStudyId, CaseStudySpec } from './types'

/** Interactive 3D case studies (KEM shows at most three). */
export const caseStudies: Record<CaseStudyId, CaseStudySpec> = {
  tower: towerCaseStudy,
  hospital: hospitalCaseStudy,
  resort: resortCaseStudy,
}
