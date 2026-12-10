import type { DisciplineCode } from '@/content/disciplines'
import type { LocalizedText } from '@/content/types'

export type CaseStudyId = 'tower' | 'hospital' | 'resort'
export type Vec3 = [number, number, number]

/** A solid part of the building (shell, podium, basement, roof). */
export type Mass = { p: Vec3; s: Vec3; kind: 'shell' | 'basement' | 'roof' | 'existing' }

/** One piece of MEP equipment in the model. Boxes use s as size; cylinders use s as [radius, height, radius]. */
export type Element = { d: DisciplineCode; shape: 'box' | 'cyl'; p: Vec3; s: Vec3 }

/** A stop on the guided tour: where the camera goes and what the panel explains. */
export type Stop = {
  id: string
  d: DisciplineCode | null
  title: LocalizedText
  text: LocalizedText
  facts?: { label: LocalizedText; value: string }[]
  camera: Vec3
  target: Vec3
  /** Where the numbered marker sits. Omitted for overview stops. */
  marker?: Vec3
}

export type CaseStudySpec = {
  id: CaseStudyId
  /** Floor-to-floor height and floor levels (y of each slab), used for slabs and the section cut. */
  floorHeight: number
  levels: { y: number; w: number; d: number; x?: number; z?: number }[]
  masses: Mass[]
  elements: Element[]
  stops: Stop[]
  /** Highest point of the model, for the section slider. */
  top: number
  bottom: number
  /** Size of the site, for camera limits and the ground grid. Defaults to the model height. */
  extent?: number
}
