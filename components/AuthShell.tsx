'use client'

import { ReactNode } from 'react'

interface AuthShellProps {
  subtitle: string
  children: ReactNode
}

export function AuthShell({ subtitle, children }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-gray-950 to-black p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-green-500">
              <div className="grid h-6 w-6 grid-cols-2 gap-0.5 rounded bg-green-500">
                <div className="bg-green-400" />
                <div className="bg-green-400" />
                <div className="bg-green-400" />
                <div className="bg-green-400" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white">Simple Finance</h1>
          </div>
          <p className="text-gray-400">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
