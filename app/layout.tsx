import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Simple Finance — Dashboard Financeiro',
  description: 'Acompanhe ganhos, gastos e investimentos em um só lugar.',
}

// Applies the stored (or system) theme before first paint so light-theme
// users do not see a dark flash. Keep in sync with Header's toggle, which
// persists the choice in localStorage under the same key.
const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='light'||(!t&&window.matchMedia('(prefers-color-scheme: light)').matches)){document.body.classList.add('light')}}catch(e){}})()`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="h-full">
      <body
        suppressHydrationWarning
        className={`${inter.className} bg-gray-950 text-white h-full`}
      >
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
      </body>
    </html>
  )
}
