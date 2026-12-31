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
    <div className={`group rounded-[2rem] border border-white/5 p-6 shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30 ${bgClass}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-white/80">{title}</p>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-white tabular-nums">{formattedAmount}</p>
        </div>
        <div className={`rounded-2xl p-4 ${iconBgClass} ${iconColorClass}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}
