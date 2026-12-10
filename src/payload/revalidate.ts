import { revalidatePath } from 'next/cache'

/** Pages are cached; after settings change every page is rebuilt on its next visit. */
export function refreshSite() {
  try {
    // The website's root layout is the locale layout inside the (frontend) group.
    revalidatePath('/(frontend)/[locale]', 'layout')
  } catch {
    // Outside a request (scripts, migrations) there is no page cache to refresh.
  }
}
