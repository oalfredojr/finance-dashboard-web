'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth, useTransactions } from '@/lib/hooks'
import { getApiErrorMessage } from '@/lib/api'
import { User } from '@/lib/types'
import { FormError } from '@/components/FormError'
import {
  TransactionForm,
  TransactionFormValues,
} from '@/components/TransactionForm'

export default function NewTransactionPage() {
  const router = useRouter()
  const { isAuthenticated, getCurrentUser } = useAuth()
  const { createTransaction } = useTransactions()

  const [user] = useState<User | null>(() => getCurrentUser())
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    Promise.resolve().then(() => setMounted(true))
    if (!isAuthenticated()) {
      router.push('/login')
    }
  }, [isAuthenticated, router])

  const handleSubmit = async (values: TransactionFormValues) => {
    setError('')
    if (!user) {
      setError('Usuário não encontrado.')
      return
    }
    setLoading(true)
    try {
      await createTransaction(user.id, values)
      router.push('/transactions')
    } catch (error) {
      setError(
        getApiErrorMessage(
          error,
          'Não foi possível criar a transação. Tente novamente.'
        )
      )
    } finally {
      setLoading(false)
    }
  }

  if (!mounted || !isAuthenticated()) {
    return null
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-gray-950 to-black p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-[2rem] border border-slate-800 bg-slate-950 p-4 shadow-[0_25px_80px_rgba(0,0,0,0.35)] sm:p-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-white">Nova transação</h1>
            <p className="mt-2 text-sm text-slate-400">
              Preencha os dados para adicionar sua movimentação financeira.
            </p>
          </div>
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

        <TransactionForm
          submitLabel="Salvar transação"
          submittingLabel="Salvando..."
          loading={loading}
          onSubmit={handleSubmit}
          onValidationError={setError}
        />
      </div>
    </div>
  )
}
