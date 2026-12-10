import * as Sentry from '@sentry/nextjs'
import { sentryDataCollection } from '@/lib/monitoring'

/** Error monitoring in the browser, switched on by NEXT_PUBLIC_SENTRY_DSN. Sets no cookies. */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.NODE_ENV,
    tracesSampleRate: 0.1,
    dataCollection: { ...sentryDataCollection, httpBodies: [] },
    ignoreErrors: ['ResizeObserver loop', 'Non-Error promise rejection captured'],
  })
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
