import 'server-only'
import { defaultRates, type Rates } from './rates'

/** Current calculator rates, and whether they are still the sample defaults. */
export async function getRates(): Promise<{ rates: Rates; sample: boolean }> {
  return { rates: defaultRates, sample: true }
}
