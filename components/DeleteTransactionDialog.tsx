'use client'

import { useEffect, useRef } from 'react'
import { formatCurrency, formatTransactionDate, TRANSACTION_TYPE_LABELS } from '@/lib/finance'
import { Transaction } from '@/lib/types'
import { FormError } from './FormError'

interface DeleteTransactionDialogProps {
  transaction: Transaction
  deleting: boolean
  error: string
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteTransactionDialog({
  transaction,
  deleting,
  error,
  onCancel,
  onConfirm,
}: DeleteTransactionDialogProps) {
  const dialogRef = useRef<HTMLElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  // Initial focus on the safe action; restore focus to the trigger on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    cancelRef.current?.focus()
    return () => previouslyFocused?.focus?.()
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [deleting, onCancel])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onCancel()
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-transaction-title"
        aria-describedby="delete-transaction-description"
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-950 p-6 shadow-2xl"
      >
        <h2
          id="delete-transaction-title"
          className="text-xl font-semibold text-white"
        >
          Excluir transação?
        </h2>
        <p id="delete-transaction-description" className="mt-3 text-slate-300">
          {transaction.name} — {TRANSACTION_TYPE_LABELS[transaction.type]} de{' '}
          {formatCurrency(transaction.amount)} em{' '}
          {formatTransactionDate(transaction.date)}. Esta ação não pode ser
          desfeita.
        </p>
        {error && (
          <div className="mt-4">
            <FormError message={error} />
          </div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            ref={cancelRef}
            onClick={onCancel}
            disabled={deleting}
            className="min-h-11 rounded-xl border border-slate-700 px-4 py-2 text-slate-200 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="min-h-11 rounded-xl bg-rose-700 px-4 py-2 font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
          >
            {deleting ? 'Excluindo...' : 'Excluir'}
          </button>
        </div>
      </section>
    </div>
  )
}
