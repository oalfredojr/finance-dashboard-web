'use client'

import { ComponentType, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks'
import { getApiErrorMessage } from '@/lib/api'
import { AuthShell } from '@/components/AuthShell'
import { FormError } from '@/components/FormError'
import { PasswordField } from '@/components/PasswordField'
import { Mail, User, Loader2, ArrowLeft } from 'lucide-react'

const MIN_PASSWORD_LENGTH = 8

interface TextFieldProps {
  id: string
  label: string
  type: 'text' | 'email'
  autoComplete: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  icon: ComponentType<{ className?: string; size?: number }>
}

function TextField({
  id,
  label,
  type,
  autoComplete,
  value,
  onChange,
  placeholder,
  icon: Icon,
}: TextFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-gray-300"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-800 bg-gray-900 py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:border-green-500 focus:outline-none"
          placeholder={placeholder}
        />
      </div>
    </div>
  )
}

export default function RegisterPage() {
  const router = useRouter()
  const { register } = useAuth()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedFirstName = firstName.trim()
    const trimmedLastName = lastName.trim()
    const normalizedEmail = email.trim().toLowerCase()

    if (!trimmedFirstName || !trimmedLastName || !normalizedEmail || !password) {
      setError('Todos os campos são obrigatórios')
      return
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(
        `A senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres`
      )
      return
    }

    if (password !== confirmPassword) {
      setError('As senhas não correspondem')
      return
    }

    setLoading(true)

    try {
      await register({
        first_name: trimmedFirstName,
        last_name: trimmedLastName,
        email: normalizedEmail,
        password,
      })
      router.push('/login?registered=1')
    } catch (error) {
      setError(
        getApiErrorMessage(error, 'Erro ao criar conta. Tente novamente.')
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell subtitle="Crie sua conta">
      <button
        onClick={() => router.back()}
        className="mb-8 flex min-h-11 items-center gap-2 text-gray-400 transition hover:text-white"
      >
        <ArrowLeft size={18} />
        Voltar
      </button>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormError message={error} />

        <TextField
          id="register-first-name"
          label="Primeiro Nome"
          type="text"
          autoComplete="given-name"
          value={firstName}
          onChange={setFirstName}
          placeholder="João"
          icon={User}
        />
        <TextField
          id="register-last-name"
          label="Sobrenome"
          type="text"
          autoComplete="family-name"
          value={lastName}
          onChange={setLastName}
          placeholder="Silva"
          icon={User}
        />
        <TextField
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="seu@email.com"
          icon={Mail}
        />
        <PasswordField
          id="register-password"
          label="Senha"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          hint={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`}
        />
        <PasswordField
          id="register-confirm-password"
          label="Confirmar Senha"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-700"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Criando conta...
            </>
          ) : (
            'Criar Conta'
          )}
        </button>

        <p className="text-center text-sm text-gray-400">
          Já tem conta?{' '}
          <Link href="/login" className="text-green-400 hover:text-green-300">
            Faça login
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
