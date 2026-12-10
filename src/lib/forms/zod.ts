import { z } from 'zod'

// Validation without generated code, so the site's Content Security Policy needs no 'unsafe-eval'.
z.config({ jitless: true })

export { z }
