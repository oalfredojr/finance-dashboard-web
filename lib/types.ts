export interface User {
  id: string
  first_name: string
  last_name: string
  email: string
  created_at?: string
  updated_at?: string
}

export type TransactionType = 'EARNING' | 'EXPENSE' | 'INVESTMENT'

export interface Transaction {
  id: string
  user_id: string
  name: string
  date: string
  amount: number
  type: TransactionType
  created_at?: string
  updated_at?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  first_name: string
  last_name: string
  email: string
  password: string
}

export interface CreateTransactionRequest {
  name: string
  date: string
  amount: number
  type: TransactionType
}

export type UpdateTransactionRequest = Partial<CreateTransactionRequest>

export interface AuthResponse {
  token: string
  user: User
}
