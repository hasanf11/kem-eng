import { revalidatePath } from 'next/cache'

/** Pages are cached; after settings change every page is rebuilt on its next visit. */
export function refreshSite() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Outside a request (scripts, migrations) there is no page cache to refresh.
  }
}
