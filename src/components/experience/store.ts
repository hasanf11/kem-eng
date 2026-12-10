import { createContext, useContext } from 'react'
import type { Phases } from './timeline'

export type ExperienceState = {
  /** Smoothed global scroll progress, 0 to 1. */
  progress: number
  phases: Phases
  /** Lighter scene for phones and low-power devices. */
  lite: boolean
}

export const ExperienceContext = createContext<{ current: ExperienceState } | null>(null)

export function useExperience() {
  const ctx = useContext(ExperienceContext)
  if (!ctx) throw new Error('useExperience must be used inside the homepage experience')
  return ctx
}
