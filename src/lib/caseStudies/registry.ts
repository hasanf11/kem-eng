import { towerCaseStudy } from '@/content/caseStudies/tower'
import type { CaseStudyId, CaseStudySpec } from './types'

/** Interactive 3D case studies (KEM shows at most three). */
export const caseStudies: Partial<Record<CaseStudyId, CaseStudySpec>> = {
  tower: towerCaseStudy,
}
