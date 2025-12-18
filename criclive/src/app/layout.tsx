import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { auth } from '@/lib/auth'
import SessionProvider from '@/components/SessionProvider'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CricLive - Cricket Tournament Management',
  description:
    'Professional cricket tournament management platform with live auctions, QR-based registration, and real-time bidding.',
  keywords: 'cricket, tournament, auction, sports management, live bidding',
  authors: [{ name: 'CricLive Team' }],
  robots: 'index, follow',
  openGraph: {
    title: 'CricLive - Cricket Tournament Management',
    description:
      'Professional cricket tournament management platform with live auctions',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CricLive - Cricket Tournament Management',
    description:
      'Professional cricket tournament management platform with live auctions',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} bg-background text-text-primary`}>
        <ErrorBoundary>
          <SessionProvider session={session}>{children}</SessionProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
