'use client'

import { useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import api, { validateNextPath } from './api'
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UpdateTransactionRequest,
  User,
  Transaction,
  CreateTransactionRequest,
} from './types'

/** The API may serialize amounts as strings; normalize at the boundary. */
function normalizeTransaction(transaction: Transaction): Transaction {
  return { ...transaction, amount: Number(transaction.amount) }
}

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.first_name === 'string' &&
    typeof candidate.last_name === 'string' &&
    typeof candidate.email === 'string'
  )
}

export const useAuth = () => {
  const router = useRouter()

  const login = useCallback(
    async (credentials: LoginRequest, nextPath?: string | null) => {
      const response = await api.post<AuthResponse>('/auth/login', credentials)
      const { token, user } = response.data
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      router.push(validateNextPath(nextPath) ?? '/dashboard')
      return { token, user }
    },
    [router]
  )

  const register = useCallback(async (data: RegisterRequest) => {
    const response = await api.post<User>('/auth/register', data)
    return response.data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }, [router])

  const getCurrentUser = useCallback((): User | null => {
    if (typeof window === 'undefined') return null
    const stored = localStorage.getItem('user')
    if (!stored) return null
    try {
      const parsed: unknown = JSON.parse(stored)
      return isUser(parsed) ? parsed : null
    } catch {
      return null
    }
  }, [])

  const isAuthenticated = useCallback((): boolean => {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem('token')
    }
    return false
  }, [])

  return useMemo(
    () => ({ login, register, logout, getCurrentUser, isAuthenticated }),
    [login, register, logout, getCurrentUser, isAuthenticated]
  )
}

export type TransactionFilters = Record<
  string,
  string | number | boolean | undefined
>

export const useTransactions = () => {
  const getTransactions = useCallback(
    async (userId: string, filters: TransactionFilters = {}) => {
      const response = await api.get<Transaction[]>(
        `/transactions/user/${userId}`,
        { params: filters }
      )
      return Array.isArray(response.data)
        ? response.data.map(normalizeTransaction)
        : []
    },
    []
  )

  const createTransaction = useCallback(
    async (userId: string, data: CreateTransactionRequest) => {
      const response = await api.post<Transaction>('/transactions', {
        ...data,
        user_id: userId,
      })
      return normalizeTransaction(response.data)
    },
    []
  )

  const updateTransaction = useCallback(
    async (transactionId: string, data: UpdateTransactionRequest) => {
      const response = await api.patch<Transaction>(
        `/transactions/${transactionId}`,
        data
      )
      return normalizeTransaction(response.data)
    },
    []
  )

  const deleteTransaction = useCallback(async (transactionId: string) => {
    await api.delete<void>(`/transactions/${transactionId}`)
  }, [])

  return useMemo(
    () => ({ getTransactions, createTransaction, updateTransaction, deleteTransaction }),
    [getTransactions, createTransaction, updateTransaction, deleteTransaction]
  )
}
