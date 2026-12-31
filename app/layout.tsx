import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Simple Finance — Dashboard Financeiro',
  description: 'Acompanhe ganhos, gastos e investimentos em um só lugar.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className={`${inter.className} bg-gray-950 text-white h-full`}>
        {children}
      </body>
    </html>
  )
}
