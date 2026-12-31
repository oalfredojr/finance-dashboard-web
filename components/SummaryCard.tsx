'use client'

import { ReactNode } from 'react'
import { formatCurrency } from '@/lib/finance'

interface SummaryCardProps {
  title: string
  amount: number
  icon: ReactNode
  bgClass: string
  iconBgClass: string
  iconColorClass: string
}

export function SummaryCard({
  title,
  amount,
  icon,
  bgClass,
  iconBgClass,
  iconColorClass,
}: SummaryCardProps) {
  const formattedAmount = formatCurrency(amount)

  return (
    <div className={`summary-card group min-w-0 rounded-[2rem] border border-white/5 p-4 shadow-lg sm:p-6 shadow-black/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30 ${bgClass}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-white/80">{title}</p>
        <div className={`shrink-0 rounded-2xl p-2.5 sm:p-3 ${iconBgClass} ${iconColorClass}`}>
          {icon}
        </div>
      </div>
      <p className="mt-3 whitespace-nowrap text-xl font-semibold tracking-tight text-white tabular-nums lg:text-2xl xl:text-3xl">{formattedAmount}</p>
    </div>
  )
}
