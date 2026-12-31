'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/hooks'
import { getApiErrorMessage } from '@/lib/api'
import { AuthShell } from '@/components/AuthShell'
import { FormError } from '@/components/FormError'
import { PasswordField } from '@/components/PasswordField'
import { Mail, Loader2, CheckCircle2 } from 'lucide-react'

function LoginForm() {
  const { login } = useAuth()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get('next')
  const justRegistered = searchParams.get('registered') === '1'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(
        { email: email.trim().toLowerCase(), password },
        nextPath
      )
    } catch (error) {
      const apiMessage = getApiErrorMessage(error, '')
      setError(
        /invalid email or password/i.test(apiMessage)
          ? 'E-mail ou senha inválidos. Confira e tente de novo.'
          : apiMessage ||
              'Erro ao fazer login. Verifique suas credenciais.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell subtitle="Faça login para acessar seu dashboard">
      <form onSubmit={handleSubmit} className="space-y-6">
        {justRegistered && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4"
          >
            <CheckCircle2
              className="mt-0.5 shrink-0 text-emerald-400"
              size={18}
            />
            <p className="text-sm text-emerald-300">
              Conta criada com sucesso. Faça login para continuar.
            </p>
          </div>
        )}

        <FormError message={error} />

        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-sm font-medium text-gray-300"
          >
            Email
          </label>
          <div className="relative">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-800 bg-gray-900 py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:border-green-500 focus:outline-none"
              placeholder="seu@email.com"
            />
          </div>
        </div>

        <PasswordField
          id="login-password"
          label="Senha"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-700"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Entrando...
            </>
          ) : (
            'Entrar'
          )}
        </button>

        <p className="text-center text-gray-400">
          Não tem conta?{' '}
          <Link href="/register" className="text-green-400 hover:text-green-300">
            Crie uma
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
