'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeftIcon,
  PlayIcon,
  PauseIcon,
  SkipForwardIcon,
  QrCodeIcon,
  SettingsIcon,
  UsersIcon,
  TrophyIcon,
} from 'lucide-react'
import { QRCard } from '@/components/ui/QRCard'
import { Leaderboard } from '@/components/ui/Leaderboard'
import { useAuctionSocket } from '@/hooks/useAuctionSocket'

interface Tournament {
  id: string
  shortId: string
  name: string
  description?: string
  status: 'draft' | 'open_registration' | 'auction' | 'closed'
  budgetPerClub: number
  maxPlayersPerClub: number
  createdAt: string
}

export default function TournamentManagementPage() {
  const params = useParams()
  const shortId = params.shortId as string

  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusLoading, setStatusLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [qrRegenerating, setQrRegenerating] = useState<string | null>(null)

  const {
    currentLot,
    topBid,
    leaderboard,
    isConnected,
    nextLot,
    formatTimeRemaining,
  } = useAuctionSocket({
    tournamentShortId: shortId,
    role: 'tournament_owner',
    token: 'owner-token', // In real app, get from session
    onError: (error) => console.error('Auction error:', error),
  })

  useEffect(() => {
    fetchTournament()
  }, [shortId]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTournament = async () => {
    try {
      // In real implementation, fetch from API
      setTournament({
        id: '1',
        shortId: shortId,
        name: 'Premier Cricket League 2024',
        description:
          'The premier cricket tournament featuring the best local clubs and players.',
        status: 'open_registration',
        budgetPerClub: 10000,
        maxPlayersPerClub: 15,
        createdAt: new Date().toISOString(),
      })
    } catch (error) {
      console.error('Failed to fetch tournament:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    if (!tournament) return

    setStatusLoading(true)
    try {
      const response = await fetch(`/api/tournaments/${tournament.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        setTournament({ ...tournament, status: newStatus as any })
      } else {
        console.error('Failed to update status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
    } finally {
      setStatusLoading(false)
    }
  }

  const handleRegenerateQR = async (type: 'registration' | 'auction') => {
    if (!tournament) return

    setQrRegenerating(type)
    try {
      const response = await fetch(`/api/tournaments/${tournament.id}/qr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      })

      if (response.ok) {
        // QR regenerated successfully
        console.log('QR code regenerated')
      }
    } catch (error) {
      console.error('Error regenerating QR:', error)
    } finally {
      setQrRegenerating(null)
    }
  }

  const getStatusActions = () => {
    if (!tournament) return []

    const actions = []

    switch (tournament.status) {
      case 'draft':
        actions.push({
          label: 'Open Registration',
          action: () => handleStatusChange('open_registration'),
          variant: 'primary',
        })
        break
      case 'open_registration':
        actions.push({
          label: 'Start Auction',
          action: () => handleStatusChange('auction'),
          variant: 'primary',
        })
        actions.push({
          label: 'Close Tournament',
          action: () => handleStatusChange('closed'),
          variant: 'secondary',
        })
        break
      case 'auction':
        actions.push({
          label: 'End Auction',
          action: () => handleStatusChange('closed'),
          variant: 'primary',
        })
        break
    }

    return actions
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: {
        color: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
        label: 'Draft',
      },
      open_registration: {
        color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        label: 'Registration Open',
      },
      auction: {
        color: 'bg-brand/20 text-brand border-brand/30',
        label: 'Live Auction',
      },
      closed: {
        color: 'bg-green-500/20 text-green-400 border-green-500/30',
        label: 'Completed',
      },
    }

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.draft

    return (
      <span
        className={`rounded-full border px-3 py-1 text-sm font-medium ${config.color}`}
      >
        {config.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
          <p className="text-text-secondary">Loading tournament...</p>
        </div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <TrophyIcon className="mx-auto mb-4 h-16 w-16 text-text-secondary" />
          <h1 className="mb-2 text-2xl font-bold text-text-primary">
            Tournament not found
          </h1>
          <Link href="/owner" className="btn-primary">
            Back to Dashboard
          </Link>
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
            <div className="flex items-center gap-4">
              <Link
                href="/owner"
                className="flex items-center gap-2 text-text-secondary hover:text-text-primary"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </Link>
              <div className="h-6 w-px bg-border"></div>
              <div>
                <h1 className="text-xl font-semibold text-text-primary">
                  {tournament.name}
                </h1>
                <div className="mt-1 flex items-center gap-3">
                  {getStatusBadge(tournament.status)}
                  <span className="text-sm text-text-secondary">
                    ID: {tournament.shortId}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link href={`/t/${shortId}`} className="btn-secondary">
                View Public Page
              </Link>
              {tournament.status === 'auction' && (
                <Link
                  href={`/t/${shortId}/auction`}
                  className="btn-primary flex items-center gap-2"
                >
                  <PlayIcon className="h-4 w-4" />
                  View Live Auction
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Status Actions */}
        <div className="mb-8 rounded-lg border border-border bg-background-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-text-primary">
                Tournament Status
              </h3>
              <p className="text-sm text-text-secondary">
                Current status: {getStatusBadge(tournament.status)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {getStatusActions().map((action, index) => (
                <button
                  key={index}
                  onClick={action.action}
                  disabled={statusLoading}
                  className={
                    action.variant === 'primary'
                      ? 'btn-primary'
                      : 'btn-secondary'
                  }
                >
                  {statusLoading ? 'Loading...' : action.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 border-b border-border">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'qr-codes', label: 'QR Codes' },
              { id: 'auction-control', label: 'Auction Control' },
              { id: 'settings', label: 'Settings' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-1 py-2 text-sm font-medium ${
                  activeTab === tab.id
                    ? 'border-brand text-brand'
                    : 'border-transparent text-text-secondary hover:border-border-hover hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="space-y-6">
                <div className="card">
                  <h3 className="mb-4 text-lg font-semibold text-text-primary">
                    Tournament Details
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Name</span>
                      <span className="text-text-primary">
                        {tournament.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Short ID</span>
                      <span className="font-mono text-text-primary">
                        {tournament.shortId}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">
                        Budget per Club
                      </span>
                      <span className="text-text-primary">
                        ₹{tournament.budgetPerClub.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">
                        Max Players per Club
                      </span>
                      <span className="text-text-primary">
                        {tournament.maxPlayersPerClub}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Created</span>
                      <span className="text-text-primary">
                        {new Date(tournament.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="mb-4 text-lg font-semibold text-text-primary">
                    Quick Stats
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded bg-background-surface p-3 text-center">
                      <div className="text-2xl font-bold text-text-primary">
                        2
                      </div>
                      <div className="text-sm text-text-secondary">
                        Registered Clubs
                      </div>
                    </div>
                    <div className="rounded bg-background-surface p-3 text-center">
                      <div className="text-2xl font-bold text-text-primary">
                        12
                      </div>
                      <div className="text-sm text-text-secondary">
                        Total Players
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Leaderboard
                entries={leaderboard}
                maxBudget={tournament.budgetPerClub}
                title="Current Standings"
              />
            </div>
          )}

          {activeTab === 'qr-codes' && (
            <div className="space-y-8">
              <QRCard
                title="Registration QR Code"
                description="Share this QR code with club owners to register their clubs and players"
                qrData={`${window.location.origin}/invite?token=sample-reg-token&type=registration`}
                copyUrl={`${window.location.origin}/invite?token=sample-reg-token&type=registration`}
                onRegenerate={() => handleRegenerateQR('registration')}
                isRegenerating={qrRegenerating === 'registration'}
              />

              <QRCard
                title="Auction QR Code"
                description="Share this QR code with registered club owners to join the live auction"
                qrData={`${window.location.origin}/invite?token=sample-auction-token&type=auction`}
                copyUrl={`${window.location.origin}/invite?token=sample-auction-token&type=auction`}
                onRegenerate={() => handleRegenerateQR('auction')}
                isRegenerating={qrRegenerating === 'auction'}
              />
            </div>
          )}

          {activeTab === 'auction-control' && (
            <div className="space-y-8">
              {tournament.status === 'auction' ? (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  <div className="space-y-6">
                    <div className="card">
                      <h3 className="mb-4 text-lg font-semibold text-text-primary">
                        Auction Controls
                      </h3>

                      {currentLot ? (
                        <div className="space-y-4">
                          <div className="rounded border bg-background-surface p-4">
                            <h4 className="mb-2 font-medium text-text-primary">
                              Current Lot
                            </h4>
                            <p className="text-text-primary">
                              {currentLot.player.name}
                            </p>
                            <p className="text-sm text-text-secondary">
                              {currentLot.player.role}, {currentLot.player.age}{' '}
                              years
                            </p>
                            <div className="mt-2 flex justify-between">
                              <span className="text-sm text-text-secondary">
                                Current Price
                              </span>
                              <span className="font-semibold text-text-primary">
                                ₹{currentLot.currentPrice}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-text-secondary">
                                Time Remaining
                              </span>
                              <span className="font-semibold text-warning">
                                {formatTimeRemaining()}
                              </span>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <button
                              onClick={nextLot}
                              className="btn-primary flex items-center gap-2"
                              disabled={!isConnected}
                            >
                              <SkipForwardIcon className="h-4 w-4" />
                              Next Lot
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="py-8 text-center">
                          <p className="mb-4 text-text-secondary">
                            No active lot
                          </p>
                          <button
                            className="btn-primary mx-auto flex items-center gap-2"
                            disabled={!isConnected}
                          >
                            <PlayIcon className="h-4 w-4" />
                            Start Next Lot
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="card">
                      <h3 className="mb-4 text-lg font-semibold text-text-primary">
                        Connection Status
                      </h3>
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-3 w-3 rounded-full ${isConnected ? 'animate-pulse bg-brand' : 'bg-danger'}`}
                        ></div>
                        <span className="text-text-primary">
                          {isConnected ? 'Connected' : 'Disconnected'}
                        </span>
                      </div>
                    </div>

                    {topBid && (
                      <div className="card">
                        <h3 className="mb-4 text-lg font-semibold text-text-primary">
                          Latest Bid
                        </h3>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-text-secondary">Club</span>
                            <span className="text-text-primary">
                              {topBid.club.name}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-secondary">Amount</span>
                            <span className="font-semibold text-text-primary">
                              ₹{topBid.amount}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-secondary">Time</span>
                            <span className="text-text-primary">
                              {new Date(topBid.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <TrophyIcon className="mx-auto mb-4 h-16 w-16 text-text-secondary" />
                  <h3 className="mb-2 text-xl font-semibold text-text-primary">
                    Auction Not Active
                  </h3>
                  <p className="mb-6 text-text-secondary">
                    Start the auction to access the control panel.
                  </p>
                  {tournament.status === 'open_registration' && (
                    <button
                      onClick={() => handleStatusChange('auction')}
                      className="btn-primary"
                      disabled={statusLoading}
                    >
                      Start Auction
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="card">
              <h3 className="mb-4 text-lg font-semibold text-text-primary">
                Tournament Settings
              </h3>
              <p className="text-text-secondary">
                Tournament settings and configuration options will be available
                here.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
