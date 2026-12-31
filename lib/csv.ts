import {
  formatTransactionDate,
  sanitizeCsvCell,
  TRANSACTION_TYPE_LABELS,
} from './finance'
import { Transaction } from './types'

/** A transaction as it may arrive from the API, where amount can be a string. */
export type CsvTransaction = Pick<Transaction, 'name' | 'date' | 'type'> & {
  amount: number | string
}

export function buildTransactionsCsv(transactions: CsvTransaction[]): string {
  const rows = [
    ['Título', 'Data', 'Tipo', 'Valor'],
    ...transactions.map((transaction) => [
      sanitizeCsvCell(transaction.name),
      formatTransactionDate(transaction.date),
      TRANSACTION_TYPE_LABELS[transaction.type],
      Number(transaction.amount).toFixed(2).replace('.', ','),
    ]),
  ]
  return rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
    .join('\n')
}

export function downloadTransactionsCsv(
  transactions: CsvTransaction[],
  filename: string
): void {
  // BOM so Excel opens the pt-BR text as UTF-8.
  const blob = new Blob(['\uFEFF', buildTransactionsCsv(transactions)], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
