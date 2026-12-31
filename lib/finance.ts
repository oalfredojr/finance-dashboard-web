import { Transaction, TransactionType } from './types'

export const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

export function getLocalDateInputValue(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses a date-only string (`YYYY-MM-DD`, optionally followed by a time
 * part) as a *local* calendar date. `new Date('2026-01-01')` is parsed as
 * UTC midnight, which displays as the previous day in UTC-3.
 * Returns null when the value has no valid date-only prefix.
 */
export function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  // Reject overflow dates such as 2026-02-31 rolling into March.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function formatTransactionDate(value: string): string {
  const date = parseDateOnly(value) ?? new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  monthIndex: number,
  year: number
): Transaction[] {
  const period = `${year}-${String(monthIndex + 1).padStart(2, '0')}`
  return transactions.filter((transaction) => transaction.date.startsWith(period))
}

export function sortTransactionsByDateDesc(
  transactions: Transaction[]
): Transaction[] {
  return [...transactions].sort((a, b) => {
    const byDate = b.date.slice(0, 10).localeCompare(a.date.slice(0, 10))
    if (byDate !== 0) return byDate
    return (b.created_at ?? '').localeCompare(a.created_at ?? '')
  })
}

export function summarizeTransactions(transactions: Transaction[]) {
  const totalFor = (type: TransactionType) =>
    transactions
      .filter((transaction) => transaction.type === type)
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0)

  const total_earnings = totalFor('EARNING')
  const total_expenses = totalFor('EXPENSE')
  const total_investments = totalFor('INVESTMENT')

  return {
    total_earnings,
    total_expenses,
    total_investments,
    net_balance: total_earnings - total_expenses - total_investments,
  }
}

export function sanitizeCsvCell(value: string): string {
  return /^[\s]*[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function formatCurrency(
  value: number | string | null | undefined
): string {
  const amount = Number(value ?? 0)
  return currencyFormatter.format(Number.isFinite(amount) ? amount : 0)
}

/**
 * Parses a user-typed BRL amount.
 * Accepts pt-BR format (`1.234,56`, `10,50`), plain integers (`10`),
 * thousands-only groups (`1.234` -> 1234) and dot-decimal input
 * (`10.50` -> 10.5, `10.5` -> 10.5) so pasting a dot-decimal value
 * does not silently multiply it by 100.
 * Returns null for empty/invalid input.
 */
export function parseBRL(value: string): number | null {
  const cleaned = value.replace(/R\$/gi, '').replace(/[\s ]/g, '')
  if (!cleaned) return null

  let normalized: string
  if (cleaned.includes(',')) {
    // pt-BR: dots are thousands separators, comma is the decimal mark.
    normalized = cleaned.replace(/\./g, '').replace(',', '.')
  } else if (cleaned.includes('.')) {
    const groups = cleaned.split('.')
    const lastGroup = groups[groups.length - 1]
    const isThousandsOnly =
      groups.length > 1 &&
      groups.slice(1).every((group) => group.length === 3)
    if (isThousandsOnly) {
      normalized = groups.join('')
    } else if (lastGroup.length >= 1 && lastGroup.length <= 2) {
      // Dot-decimal, e.g. 10.50 or 1.234.56.
      normalized = `${groups.slice(0, -1).join('')}.${lastGroup}`
    } else {
      return null
    }
  } else {
    normalized = cleaned
  }

  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

export function formatBRL(value: number | string): string {
  const amount = typeof value === 'string' ? parseBRL(value) : value
  if (amount === null || !Number.isFinite(amount)) return ''
  return formatCurrency(amount)
}

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  EARNING: 'Ganho',
  EXPENSE: 'Gasto',
  INVESTMENT: 'Investimento',
}
