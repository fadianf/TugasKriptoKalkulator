import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: 'CryptoChiper',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/logo web kripto kalkulator.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/logo web kripto kalkulator.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/logo web kripto kalkulator.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/logo web kripto kalkulator.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#1a1a2e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrains.variable} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
