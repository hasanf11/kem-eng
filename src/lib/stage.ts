/**
 * Preview build: set STAGE_PREVIEW=1 to publish only the home page and the services pages.
 * Every other page shows a "coming soon" page with the same header and footer.
 */
export function isStagePreview() {
  // The full-site branch always shows every page, whatever the project's variables say.
  if (process.env.VERCEL_GIT_COMMIT_REF === FULL_SITE_BRANCH) return false
  return process.env.STAGE_PREVIEW === '1'
}

/** Branch that deploys the whole website for internal review. */
export const FULL_SITE_BRANCH = 'full-site'

/** Whether a path is open in the preview build, and the language prefix it carries. */
export function stageAllows(pathname: string) {
  const m = pathname.match(/^\/(en|ar|fr)(?=\/|$)/)
  const locale = m?.[1] ?? ''
  const rest = pathname.slice(m ? m[0].length : 0).replace(/\/+$/, '')
  const allowed = rest === '' || rest === '/coming-soon' || rest === '/services' || rest.startsWith('/services/')
  return { locale, allowed }
}
