'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useAuth, useTransactions } from '@/lib/hooks'
import { getApiErrorMessage } from '@/lib/api'
import { Transaction } from '@/lib/types'
import { FormError } from '@/components/FormError'
import {
  TransactionForm,
  TransactionFormValues,
} from '@/components/TransactionForm'

export default function EditTransactionPage() {
  const router = useRouter()
  const { transactionId } = useParams<{ transactionId: string }>()
  const { isAuthenticated, getCurrentUser } = useAuth()
  const { getTransactions, updateTransaction } = useTransactions()
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login')
      return
    }

    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.replace('/login')
      return
    }

    getTransactions(currentUser.id)
      .then((items) => {
        const found = items.find((item) => item.id === transactionId)
        if (!found) {
          setError('Transação não encontrada.')
          return
        }
        setTransaction(found)
      })
      .catch((loadError) =>
        setError(
          getApiErrorMessage(loadError, 'Não foi possível carregar a transação.')
        )
      )
      .finally(() => setLoading(false))
  }, [getCurrentUser, getTransactions, isAuthenticated, router, transactionId])

  const handleSubmit = async (values: TransactionFormValues) => {
    if (!transaction) return
    setError('')
    setSaving(true)
    try {
      await updateTransaction(transaction.id, values)
      router.push('/transactions')
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          'Não foi possível salvar as alterações.'
        )
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-gray-950 text-slate-300">
        Carregando transação...
      </main>
    )
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-gray-950 to-black p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-[2rem] border border-slate-800 bg-slate-950 p-4 shadow-[0_25px_80px_rgba(0,0,0,0.35)] sm:p-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold text-white">Editar transação</h1>
          <Link
            href="/transactions"
            className="text-sm font-medium text-slate-300 hover:text-white"
          >
            Voltar para transações
          </Link>
        </div>

        {error && (
          <div className="mb-6">
            <FormError message={error} />
          </div>
        )}

        {transaction && (
          <TransactionForm
            initialName={transaction.name}
            initialDate={transaction.date.slice(0, 10)}
            initialAmount={Number(transaction.amount)}
            initialType={transaction.type}
            submitLabel="Salvar alterações"
            submittingLabel="Salvando..."
            loading={saving}
            onSubmit={handleSubmit}
            onValidationError={setError}
          />
        )}
      </div>
    </main>
  )
}
