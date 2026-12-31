'use client'

import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sidebar,
  Header,
  SummaryCard,
  TransactionsTable,
  TransactionChart,
} from '@/components'
import { useAuth, useTransactions } from '@/lib/hooks'
import { User, Transaction } from '@/lib/types'
import { filterTransactionsByPeriod, MONTH_NAMES, sortTransactionsByDateDesc, summarizeTransactions } from '@/lib/finance'
import { downloadTransactionsCsv } from '@/lib/csv'
import { DollarSign, Slash, Wallet, PiggyBank } from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const { getCurrentUser, isAuthenticated } = useAuth()
  const { getTransactions } = useTransactions()

  const [user] = useState<User | null>(() => {
    try {
      return getCurrentUser()
    } catch {
      return null
    }
  })
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date()
    return MONTH_NAMES[now.getMonth()]
  })
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear())
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [mounted, setMounted] = useState(false)
  const loadingRef = useRef(false)

  const filteredTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, MONTH_NAMES.indexOf(selectedMonth), selectedYear),
    [transactions, selectedMonth, selectedYear]
  )

  const loadData = useCallback(async (userId: string) => {
    if (loadingRef.current) {
      return
    }

    loadingRef.current = true
    setLoadError('')
    try {
      setLoading(true)
      const transactionsData = await getTransactions(userId)
      setTransactions(Array.isArray(transactionsData) ? transactionsData : [])
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      setTransactions([])
      setLoadError('Não foi possível carregar os dados. Verifique a conexão e tente novamente.')
    } finally {
      setLoading(false)
      loadingRef.current = false
    }
  }, [getTransactions])

  const handleExportTransactions = () => {
    if (!user) return
    downloadTransactionsCsv(
      filteredTransactions,
      `transacoes_${user.first_name.toLowerCase()}_${user.last_name.toLowerCase()}.csv`
    )
  }

  const recentTransactions = useMemo(
    () => sortTransactionsByDateDesc(filteredTransactions).slice(0, 5),
    [filteredTransactions]
  )

  const summary = useMemo(() => summarizeTransactions(filteredTransactions), [filteredTransactions])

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

    Promise.resolve().then(() => loadData(currentUser.id))
  }, [isAuthenticated, getCurrentUser, loadData, router])

  const handleAddTransaction = () => {
    router.push('/transactions/new')
  }

  if (!mounted) {
    return null
  }

  return (
    <div suppressHydrationWarning className="flex h-dvh">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <Header selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} selectedYear={selectedYear} onYearChange={setSelectedYear} />

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_55%)] bg-slate-950">
          <div className="p-4 sm:p-8 max-w-7xl mx-auto">
            {loading ? (
              <div className="animate-pulse" aria-label="Carregando">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-8">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-36 rounded-[2rem] bg-slate-900/80" />
                  ))}
                </div>
                <div className="h-96 rounded-[2rem] bg-slate-900/60" />
              </div>
            ) : loadError ? (
              <div role="alert" className="mx-auto mt-12 max-w-xl rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-rose-100">
                <p>{loadError}</p>
                <button
                  onClick={() => user && loadData(user.id)}
                  className="mt-4 rounded-xl min-h-11 bg-rose-700 px-4 py-2 font-medium text-white hover:bg-rose-800"
                >
                  Tentar novamente
                </button>
              </div>
            ) : (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-8">
                  <SummaryCard
                    title="Ganhos"
                    amount={summary?.total_earnings || 0}
                    icon={
                      <DollarSign className="w-6 h-6" />
                    }
                    bgClass="bg-gradient-to-br from-emerald-950 to-slate-950"
                    iconBgClass="bg-emerald-700"
                    iconColorClass="text-emerald-200"
                  />
                  <SummaryCard
                    title="Gastos"
                    amount={summary?.total_expenses || 0}
                    icon={
                      <Slash className="w-6 h-6" />
                    }
                    bgClass="bg-gradient-to-br from-rose-950 to-slate-950"
                    iconBgClass="bg-rose-700"
                    iconColorClass="text-rose-200"
                  />
                  <SummaryCard
                    title="Saldo"
                    amount={summary?.net_balance || 0}
                    icon={
                      <Wallet className="w-6 h-6" />
                    }
                    bgClass="bg-gradient-to-br from-slate-800 to-slate-950"
                    iconBgClass="bg-slate-800"
                    iconColorClass="text-slate-200"
                  />
                  <SummaryCard
                    title="Investimentos"
                    amount={summary?.total_investments || 0}
                    icon={
                      <PiggyBank className="w-6 h-6" />
                    }
                    bgClass="bg-gradient-to-br from-sky-950 to-slate-950"
                    iconBgClass="bg-sky-700"
                    iconColorClass="text-sky-200"
                  />
                </div>

                {/* Transactions and Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8 mb-8">
                  {/* Transactions Table */}
                  <div className="min-w-0 lg:col-span-2">
                    <TransactionsTable
                      transactions={recentTransactions}
                      onAddNew={handleAddTransaction}
                      onExportCSV={handleExportTransactions}
                      showActions={false}
                    />
                  </div>

                  {/* Chart */}
                  <div>
                    <TransactionChart
                      earnings={summary?.total_earnings || 0}
                      expenses={summary?.total_expenses || 0}
                      investments={summary?.total_investments || 0}
                    />
                  </div>
                </div>

              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
