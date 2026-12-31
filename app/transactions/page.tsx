'use client'

import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Sidebar, Header, TransactionsTable } from '@/components'
import { DeleteTransactionDialog } from '@/components/DeleteTransactionDialog'
import { FormError } from '@/components/FormError'
import { useAuth, useTransactions } from '@/lib/hooks'
import { getApiErrorMessage } from '@/lib/api'
import { Transaction, User } from '@/lib/types'
import {
  filterTransactionsByPeriod,
  MONTH_NAMES,
  sortTransactionsByDateDesc,
} from '@/lib/finance'
import { downloadTransactionsCsv } from '@/lib/csv'

export default function TransactionsPage() {
  const router = useRouter()
  const { isAuthenticated, getCurrentUser } = useAuth()
  const { getTransactions, deleteTransaction } = useTransactions()

  const [user] = useState<User | null>(() => getCurrentUser())
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date()
    return MONTH_NAMES[now.getMonth()]
  })
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear())
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const loadingRef = useRef(false)
  const [error, setError] = useState('')
  const [transactionToDelete, setTransactionToDelete] =
    useState<Transaction | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const loadTransactions = useCallback(
    async (userId: string) => {
      if (loadingRef.current) {
        return
      }

      loadingRef.current = true
      setLoading(true)
      setError('')

      try {
        const data = await getTransactions(userId)
        setTransactions(data)
      } catch (err) {
        setError(
          getApiErrorMessage(
            err,
            'Não foi possível carregar as transações no momento.'
          )
        )
        setTransactions([])
      } finally {
        setLoading(false)
        loadingRef.current = false
      }
    },
    [getTransactions]
  )

  useEffect(() => {
    Promise.resolve().then(() => setMounted(true))
  }, [])

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login')
      return
    }

    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push('/login')
      return
    }

    Promise.resolve().then(() => loadTransactions(currentUser.id))
  }, [isAuthenticated, getCurrentUser, loadTransactions, router])

  const handleDeleteTransaction = (transactionId: string) => {
    setDeleteError('')
    setTransactionToDelete(
      transactions.find((transaction) => transaction.id === transactionId) ??
        null
    )
  }

  const confirmDeleteTransaction = async () => {
    if (!user || !transactionToDelete) return

    try {
      setDeleting(true)
      setDeleteError('')
      await deleteTransaction(transactionToDelete.id)
      setTransactionToDelete(null)
      await loadTransactions(user.id)
    } catch (err) {
      setDeleteError(
        getApiErrorMessage(err, 'Falha ao excluir a transação. Tente novamente.')
      )
    } finally {
      setDeleting(false)
    }
  }

  const handleAddTransaction = () => {
    router.push('/transactions/new')
  }

  const handleEditTransaction = (transactionId: string) => {
    router.push(`/transactions/${transactionId}/edit`)
  }

  const filteredTransactions = useMemo(
    () =>
      sortTransactionsByDateDesc(
        filterTransactionsByPeriod(
          transactions,
          MONTH_NAMES.indexOf(selectedMonth),
          selectedYear
        )
      ),
    [transactions, selectedMonth, selectedYear]
  )

  if (!mounted) {
    return null
  }

  return (
    <div suppressHydrationWarning className="flex h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
          selectedYear={selectedYear}
          onYearChange={setSelectedYear}
        />
        <div className="flex-1 overflow-y-auto bg-black">
          <div className="mx-auto max-w-7xl p-4 sm:p-8">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h1 className="text-3xl font-semibold text-white">Transações</h1>
                  <p className="mt-2 max-w-2xl text-sm text-slate-400">
                    Consulte, adicione, edite ou exclua transações vinculadas ao
                    seu perfil.
                  </p>
                </div>
                <button
                  onClick={handleAddTransaction}
                  className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                >
                  Adicionar transação
                </button>
              </div>

              <FormError message={error} />

              {loading ? (
                <div className="rounded-3xl border border-slate-700 bg-slate-950 p-8 text-center text-slate-300">
                  Carregando transações...
                </div>
              ) : (
                <TransactionsTable
                  transactions={filteredTransactions}
                  onAddNew={handleAddTransaction}
                  onEdit={handleEditTransaction}
                  onDelete={handleDeleteTransaction}
                  onExportCSV={() =>
                    downloadTransactionsCsv(
                      filteredTransactions,
                      `transacoes_${user?.first_name?.toLowerCase() || 'usuario'}.csv`
                    )
                  }
                />
              )}

              {transactionToDelete && (
                <DeleteTransactionDialog
                  transaction={transactionToDelete}
                  deleting={deleting}
                  error={deleteError}
                  onCancel={() => setTransactionToDelete(null)}
                  onConfirm={confirmDeleteTransaction}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
