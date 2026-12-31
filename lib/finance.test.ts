import { describe, expect, it } from 'vitest'
import {
  filterTransactionsByPeriod,
  formatBRL,
  formatTransactionDate,
  getLocalDateInputValue,
  parseBRL,
  parseDateOnly,
  sanitizeCsvCell,
  sortTransactionsByDateDesc,
  summarizeTransactions,
} from './finance'
import { buildTransactionsCsv } from './csv'
import { Transaction } from './types'

const transactions: Transaction[] = [
  { id: 'a', user_id: 'u', name: 'Salário', date: '2025-01-15', amount: 5000, type: 'EARNING' },
  { id: 'b', user_id: 'u', name: 'Aluguel', date: '2025-01-20', amount: 1500, type: 'EXPENSE' },
  { id: 'c', user_id: 'u', name: 'CDB', date: '2025-01-21', amount: 800, type: 'INVESTMENT' },
  { id: 'd', user_id: 'u', name: 'Bônus', date: '2026-01-15', amount: 500, type: 'EARNING' },
]

describe('finance helpers', () => {
  it('filters by month and year, not month alone', () => {
    expect(filterTransactionsByPeriod(transactions, 0, 2025).map(({ id }) => id)).toEqual([
      'a',
      'b',
      'c',
    ])
  })

  it('subtracts investments from the net balance, matching the API contract', () => {
    expect(summarizeTransactions(transactions)).toEqual({
      total_earnings: 5500,
      total_expenses: 1500,
      total_investments: 800,
      net_balance: 3200,
    })
  })

  it('neutralizes spreadsheet formula prefixes in exported cells', () => {
    expect(sanitizeCsvCell('=HYPERLINK("https://example.test")')).toBe(
      '\'=HYPERLINK("https://example.test")'
    )
    expect(sanitizeCsvCell('despesa normal')).toBe('despesa normal')
  })

  it('formats the date input using the local calendar date', () => {
    expect(getLocalDateInputValue(new Date(2026, 0, 3))).toBe('2026-01-03')
  })

  it('parses date-only strings as local dates, not UTC midnight', () => {
    // In UTC-3, new Date('2026-01-01') would render as 31 Dec 2025.
    const parsed = parseDateOnly('2026-01-01')
    expect(parsed?.getFullYear()).toBe(2026)
    expect(parsed?.getMonth()).toBe(0)
    expect(parsed?.getDate()).toBe(1)
    expect(formatTransactionDate('2026-01-01')).toContain('01')
    expect(formatTransactionDate('2026-01-01')).toContain('2026')
    expect(formatTransactionDate('2026-01-01T00:00:00.000Z')).toContain('01')
  })

  it('rejects overflow and malformed date-only strings', () => {
    expect(parseDateOnly('2026-02-31')).toBeNull()
    expect(parseDateOnly('not-a-date')).toBeNull()
  })

  it('sorts transactions by date descending without mutating the input', () => {
    const sorted = sortTransactionsByDateDesc(transactions)
    expect(sorted.map(({ id }) => id)).toEqual(['d', 'c', 'b', 'a'])
    expect(transactions.map(({ id }) => id)).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('parseBRL / formatBRL', () => {
  it('parses pt-BR amounts', () => {
    expect(parseBRL('1.234,56')).toBe(1234.56)
    expect(parseBRL('10,50')).toBe(10.5)
    expect(parseBRL('R$ 5.500,00')).toBe(5500)
    expect(parseBRL('10')).toBe(10)
  })

  it('does not turn dot-decimal input into a hundredfold value', () => {
    expect(parseBRL('10.50')).toBe(10.5)
    expect(parseBRL('10.5')).toBe(10.5)
    expect(parseBRL('0.99')).toBe(0.99)
  })

  it('treats dot groups of three as thousands separators', () => {
    expect(parseBRL('1.234')).toBe(1234)
    expect(parseBRL('1.234.567')).toBe(1234567)
  })

  it('rejects empty and invalid input', () => {
    expect(parseBRL('')).toBeNull()
    expect(parseBRL('abc')).toBeNull()
    expect(parseBRL('1,2,3')).toBeNull()
    expect(parseBRL('10.5000')).toBeNull()
  })

  it('formats numbers and parseable strings as BRL', () => {
    expect(formatBRL(1234.56)).toContain('1.234,56')
    expect(formatBRL('10.50')).toContain('10,50')
    expect(formatBRL('abc')).toBe('')
  })
})

describe('buildTransactionsCsv', () => {
  it('uses Valor header, local date, type label and string amounts', () => {
    const csv = buildTransactionsCsv([
      { name: '=cmd', date: '2026-01-01', type: 'EXPENSE', amount: '10.5' },
    ])
    const [header, row] = csv.split('\n')
    expect(header).toContain('"Valor"')
    expect(row).toContain('"\'=cmd"')
    expect(row).toContain('01')
    expect(row).toContain('"Gasto"')
    expect(row).toContain('"10,50"')
  })
})
