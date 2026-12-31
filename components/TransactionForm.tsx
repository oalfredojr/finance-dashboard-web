'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import {
  formatBRL,
  getLocalDateInputValue,
  parseBRL,
  TRANSACTION_TYPE_LABELS,
} from '@/lib/finance'
import { CreateTransactionRequest, TransactionType } from '@/lib/types'

export type TransactionFormValues = CreateTransactionRequest

interface TransactionFormProps {
  initialName?: string
  initialDate?: string
  /** Amount in reais; shown formatted as BRL. */
  initialAmount?: number
  initialType?: TransactionType
  submitLabel: string
  submittingLabel: string
  loading: boolean
  onSubmit: (values: TransactionFormValues) => void
  onValidationError: (message: string) => void
}

const inputClassName =
  'w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none focus:border-emerald-500'
const labelClassName = 'mb-2 block text-sm font-medium text-slate-300'

export function TransactionForm({
  initialName = '',
  initialDate = getLocalDateInputValue(),
  initialAmount,
  initialType = 'EARNING',
  submitLabel,
  submittingLabel,
  loading,
  onSubmit,
  onValidationError,
}: TransactionFormProps) {
  const [name, setName] = useState(initialName)
  const [date, setDate] = useState(initialDate)
  const [amount, setAmount] = useState(
    initialAmount === undefined ? '' : formatBRL(initialAmount)
  )
  const [type, setType] = useState<TransactionType>(initialType)

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(event.target.value.replace(/[^0-9,.]/g, ''))
  }

  const handleAmountBlur = () => {
    if (!amount) return
    const parsed = parseBRL(amount)
    if (parsed !== null) setAmount(formatBRL(parsed))
  }

  const handleAmountFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    // Select the whole value so typing replaces it instead of appending
    // to the formatted amount (e.g. "5000,00" + "350,00").
    event.target.select()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedAmount = parseBRL(amount)
    if (!name.trim() || !date || parsedAmount === null || parsedAmount <= 0) {
      onValidationError('Informe descrição, data e um valor maior que zero.')
      return
    }
    onSubmit({ name: name.trim(), date, amount: parsedAmount, type })
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="transaction-name" className={labelClassName}>
            Descrição
          </label>
          <input
            id="transaction-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className={inputClassName}
            placeholder="Salário, Netflix, CDB"
          />
        </div>
        <div>
          <label htmlFor="transaction-date" className={labelClassName}>
            Data
          </label>
          <input
            id="transaction-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
            className={inputClassName}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="transaction-amount" className={labelClassName}>
            Valor
          </label>
          <input
            id="transaction-amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={handleAmountChange}
            onBlur={handleAmountBlur}
            onFocus={handleAmountFocus}
            required
            className={inputClassName}
            placeholder="R$ 5.500,00"
          />
        </div>
        <div>
          <label htmlFor="transaction-type" className={labelClassName}>
            Tipo
          </label>
          <select
            id="transaction-type"
            value={type}
            onChange={(event) =>
              setType(event.target.value as TransactionType)
            }
            className={inputClassName}
          >
            {(
              Object.entries(TRANSACTION_TYPE_LABELS) as [
                TransactionType,
                string,
              ][]
            ).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/transactions"
          className="inline-flex min-h-11 items-center justify-center rounded-3xl border border-slate-800 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-700 hover:text-white"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center rounded-3xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}
