/**
 * What error reports may contain. Forms, uploads, portal links and assistant
 * conversations carry personal data, so reports keep only the error itself.
 */
export const sentryDataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
  stackFrameVariables: false,
} as const
