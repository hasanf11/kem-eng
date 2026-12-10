import * as Sentry from '@sentry/nextjs'
import { sentryDataCollection } from '@/lib/monitoring'

/** Error monitoring on the server, switched on by NEXT_PUBLIC_SENTRY_DSN. */
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
  if (!dsn) return
  if (process.env.NEXT_RUNTIME === 'nodejs' || process.env.NEXT_RUNTIME === 'edge') {
    Sentry.init({
      dsn,
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
      tracesSampleRate: 0.1,
      dataCollection: { ...sentryDataCollection, httpBodies: [] },
    })
  }
}

export const onRequestError = Sentry.captureRequestError
