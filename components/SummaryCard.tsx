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
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-white/80">{title}</p>
          <p className="mt-4 whitespace-nowrap text-xl lg:text-2xl font-semibold tracking-tight text-white tabular-nums xl:text-3xl">{formattedAmount}</p>
        </div>
        <div className={`shrink-0 rounded-2xl p-3 sm:p-4 ${iconBgClass} ${iconColorClass}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}
