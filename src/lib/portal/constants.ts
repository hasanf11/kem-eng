/** Project phases shown to clients in the portal, in order. */
export const projectPhases = ['concept', 'schematic', 'detailed', 'tender', 'construction', 'handover'] as const
export type ProjectPhase = (typeof projectPhases)[number]

export const phaseStatuses = ['pending', 'active', 'done'] as const
export type PhaseStatus = (typeof phaseStatuses)[number]

export const projectStatuses = ['active', 'onHold', 'completed'] as const
export type ProjectStatus = (typeof projectStatuses)[number]

export const documentCategories = ['drawings', 'calculations', 'specifications', 'boq', 'reports', 'minutes', 'other'] as const
export type DocumentCategory = (typeof documentCategories)[number]

const label = (v: string) => v.charAt(0).toUpperCase() + v.slice(1).replace(/([A-Z])/g, ' $1').toLowerCase()
export const adminOptions = (values: readonly string[]) => values.map((value) => ({ label: label(value), value }))

export const submittalKinds = ['materials', 'shopDrawings', 'calculations', 'methodStatements', 'samples', 'asBuilt', 'omManuals'] as const
export type SubmittalKind = (typeof submittalKinds)[number]

/** preparing → submitted → underReview → returned (with a review code). */
export const submittalStatuses = ['preparing', 'submitted', 'underReview', 'returned'] as const
export type SubmittalStatus = (typeof submittalStatuses)[number]
