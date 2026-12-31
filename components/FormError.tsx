'use client'

import { AlertCircle } from 'lucide-react'

export function FormError({ message }: { message: string }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4"
    >
      <AlertCircle className="mt-0.5 shrink-0 text-red-500" size={18} />
      <p className="text-sm text-red-400">{message}</p>
    </div>
  )
}
