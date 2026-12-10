import 'server-only'
import { defaultRates, type Rates } from './rates'

/** Current calculator rates. */
export async function getRates(): Promise<Rates> {
  return defaultRates
}
