'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeftRight, BarChart3, LayoutGrid, Wallet } from 'lucide-react'
import { useAuth } from '@/lib/hooks'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/transactions', label: 'Transações', icon: ArrowLeftRight },
  { href: '/analise', label: 'Análise', icon: BarChart3 },
]

export function Sidebar() {
  const pathname = usePathname()
  const { getCurrentUser } = useAuth()
  const user = typeof window !== 'undefined' ? getCurrentUser() : null

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(`${path}/`)

  return (
    <aside className="flex w-16 shrink-0 flex-col border-r border-slate-800/80 bg-slate-950 p-2 lg:w-72 lg:p-6">
      <div className="mb-6 lg:mb-10">
        <div className="mb-3 flex items-center justify-center gap-3 lg:justify-start">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/20">
            <Wallet size={22} />
          </div>
          <div className="hidden lg:block">
            <p className="text-base font-semibold tracking-tight text-white">
              Simple Finance
            </p>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
              Dashboard
            </p>
          </div>
        </div>
        <p className="hidden text-sm leading-relaxed text-slate-400 lg:block">
          Acompanhe suas métricas e navegue entre análises de forma rápida.
        </p>
      </div>

      <nav className="space-y-1.5" aria-label="Navegação principal">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`group flex min-h-11 items-center justify-center gap-3 rounded-2xl p-2 transition lg:justify-start lg:px-3 lg:py-2.5 ${
                active
                  ? 'bg-emerald-500/10 text-white ring-1 ring-emerald-500/30'
                  : 'text-slate-300 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                  active
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : 'bg-slate-800/80 text-slate-200 group-hover:bg-slate-700'
                }`}
              >
                <Icon size={20} />
              </span>
              <span className="sr-only lg:not-sr-only lg:font-medium">
                {label}
              </span>
            </Link>
          )
        })}
      </nav>

      {user && (
        <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-900/60 p-2 text-white lg:rounded-3xl lg:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-semibold text-white lg:h-11 lg:w-11">
              {user.first_name.charAt(0)}
              {user.last_name.charAt(0)}
            </div>
            <div className="hidden min-w-0 lg:block">
              <p className="truncate font-semibold">
                {user.first_name} {user.last_name}
              </p>
              <p className="truncate text-sm text-slate-400">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
