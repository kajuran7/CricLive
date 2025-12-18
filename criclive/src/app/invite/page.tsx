'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  TrophyIcon,
  QrCodeIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
} from 'lucide-react'

export default function InvitePage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tokenValid, setTokenValid] = useState(false)
  const [inviteType, setInviteType] = useState<string | null>(null)

  const token = searchParams.get('token')
  const type = searchParams.get('type')

  useEffect(() => {
    if (!token || !type) {
      setError('Invalid invite link')
      setLoading(false)
      return
    }

    // Validate token and type
    if (!['registration', 'auction'].includes(type)) {
      setError('Invalid invite type')
      setLoading(false)
      return
    }

    setInviteType(type)
    setTokenValid(true)
    setLoading(false)
  }, [token, type])

  const handleAcceptInvite = () => {
    if (!token || !type) return

    // Redirect to club dashboard with invite parameters
    router.push(`/club?token=${token}&type=${type}`)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
          <p className="text-text-secondary">Validating invite...</p>
        </div>
      </div>
    )
  }

  if (error || !tokenValid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="mx-4 w-full max-w-md">
          <div className="card text-center">
            <AlertTriangleIcon className="mx-auto mb-4 h-16 w-16 text-danger" />
            <h1 className="mb-2 text-2xl font-bold text-text-primary">
              Invalid Invite
            </h1>
            <p className="mb-6 text-text-secondary">
              {error || 'This invite link is invalid or has expired.'}
            </p>
            <Link href="/" className="btn-primary">
              Go to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <QrCodeIcon className="h-8 w-8 text-brand" />
              <div>
                <h1 className="text-2xl font-bold text-text-primary">
                  CricLive Invite
                </h1>
                <p className="text-text-secondary">
                  Tournament Registration & Auction Platform
                </p>
              </div>
            </div>
            <Link href="/" className="btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-brand/20">
            <CheckCircleIcon className="h-10 w-10 text-brand" />
          </div>

          <h2 className="mb-4 text-3xl font-bold text-text-primary">
            You're Invited!
          </h2>

          {inviteType === 'registration' ? (
            <div>
              <p className="mb-6 text-xl text-text-secondary">
                You've been invited to register your club for a cricket
                tournament.
              </p>

              <div className="card mx-auto mb-8 max-w-md text-left">
                <h3 className="mb-3 font-semibold text-text-primary">
                  What happens next?
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      1
                    </div>
                    <div>
                      <div className="font-medium text-text-primary">
                        Register Your Club
                      </div>
                      <div className="text-text-secondary">
                        Enter your club name and details
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      2
                    </div>
                    <div>
                      <div className="font-medium text-text-primary">
                        Add Players
                      </div>
                      <div className="text-text-secondary">
                        Register your cricket players for the tournament
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      3
                    </div>
                    <div>
                      <div className="font-medium text-text-primary">
                        Join Auction
                      </div>
                      <div className="text-text-secondary">
                        Participate in the live player auction when it starts
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleAcceptInvite}
                className="btn-primary px-8 py-3 text-lg"
              >
                Register My Club
              </button>
            </div>
          ) : (
            <div>
              <p className="mb-6 text-xl text-text-secondary">
                You've been invited to join a live cricket auction.
              </p>

              <div className="card mx-auto mb-8 max-w-md text-left">
                <h3 className="mb-3 font-semibold text-text-primary">
                  Auction Features
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 text-brand" />
                    <span className="text-text-primary">Real-time bidding</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 text-brand" />
                    <span className="text-text-primary">
                      Live budget tracking
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 text-brand" />
                    <span className="text-text-primary">Player statistics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 text-brand" />
                    <span className="text-text-primary">Live leaderboard</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleAcceptInvite}
                className="btn-primary px-8 py-3 text-lg"
              >
                Join Live Auction
              </button>
            </div>
          )}

          <p className="mt-6 text-sm text-text-secondary">
            By accepting this invite, you agree to participate in the tournament
            according to its rules and regulations.
          </p>
        </div>

        {/* Features Section */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="text-center">
            <TrophyIcon className="mx-auto mb-3 h-8 w-8 text-brand" />
            <h4 className="mb-2 font-semibold text-text-primary">
              Professional Platform
            </h4>
            <p className="text-sm text-text-secondary">
              Built for serious cricket tournament management with advanced
              features.
            </p>
          </div>

          <div className="text-center">
            <QrCodeIcon className="mx-auto mb-3 h-8 w-8 text-brand" />
            <h4 className="mb-2 font-semibold text-text-primary">
              Easy Registration
            </h4>
            <p className="text-sm text-text-secondary">
              Quick QR code-based registration process for clubs and players.
            </p>
          </div>

          <div className="text-center">
            <CheckCircleIcon className="mx-auto mb-3 h-8 w-8 text-brand" />
            <h4 className="mb-2 font-semibold text-text-primary">
              Live Auctions
            </h4>
            <p className="text-sm text-text-secondary">
              Real-time bidding system with transparent and fair auction
              process.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
