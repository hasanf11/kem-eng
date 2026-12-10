/** What each upload form accepts. Shared by the browser and the server. */
export type UploadKind = 'cv' | 'brief'

export type UploadRule = {
  extensions: string[]
  maxFileMb: number
  maxFiles: number
}

export const uploadRules: Record<UploadKind, UploadRule> = {
  cv: { extensions: ['pdf', 'doc', 'docx'], maxFileMb: 10, maxFiles: 2 },
  brief: { extensions: ['pdf', 'dwg', 'dxf', 'zip', 'jpg', 'jpeg', 'png', 'docx', 'xlsx'], maxFileMb: 100, maxFiles: 10 },
}

export function extensionOf(name: string) {
  const i = name.lastIndexOf('.')
  return i >= 0 ? name.slice(i + 1).toLowerCase() : ''
}

export function checkFile(kind: UploadKind, file: { name: string; size: number }): 'type' | 'size' | null {
  const rule = uploadRules[kind]
  if (!rule.extensions.includes(extensionOf(file.name))) return 'type'
  if (file.size <= 0 || file.size > rule.maxFileMb * 1024 * 1024) return 'size'
  return null
}

/** Paths created by the signing endpoint: kind/yyyy-mm/uuid/file-name */
export const uploadPathPattern = /^(cv|brief|design|tender|report|submittals)\/\d{4}-\d{2}\/[0-9a-f-]{36}\/[\w.\- ]{1,120}$/

export type UploadedFile = { name: string; path: string; size: number }
