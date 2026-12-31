import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // frame-ancestors only: a full CSP would need nonces for Next/Recharts
  // inline styles and scripts, so it is intentionally not set here.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
]

export default function nextConfig(phase: string): NextConfig {
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    !process.env.NEXT_PUBLIC_API_URL
  ) {
    throw new Error(
      'NEXT_PUBLIC_API_URL must be set for production builds ' +
        '(see .env.example). Refusing to build against the localhost default.'
    )
  }

  return {
    async headers() {
      return [
        {
          source: '/:path*',
          headers: securityHeaders,
        },
      ]
    },
  }
}
