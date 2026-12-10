/** Consultant review codes used on MEP submittals. */
export const reviewCodes = ['A', 'B', 'C', 'D'] as const
export type ReviewCode = (typeof reviewCodes)[number]

export const reviewCodeColors: Record<ReviewCode, string> = {
  A: '#22c55e',
  B: '#84cc16',
  C: '#f59e0b',
  D: '#ef4444',
}
