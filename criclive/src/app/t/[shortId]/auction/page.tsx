'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeftIcon, TrophyIcon, UsersIcon, ClockIcon } from 'lucide-react'
import { useAuctionSocket } from '@/hooks/useAuctionSocket'
import { LotCard } from '@/components/ui/LotCard'
import { Leaderboard } from '@/components/ui/Leaderboard'
import { Timer } from '@/components/ui/Timer'

export default function LiveAuctionPage() {
  const params = useParams()
  const shortId = params.shortId as string

  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [showConnectionStatus, setShowConnectionStatus] = useState(true)

  const {
    currentLot,
    topBid,
    leaderboard,
    isConnected,
    timeRemaining,
    formatTimeRemaining,
  } = useAuctionSocket({
    tournamentShortId: shortId,
    role: 'viewer',
    onError: (error) => {
      setConnectionError(error)
      console.error('Auction error:', error)
    },
  })

  useEffect(() => {
    if (isConnected) {
      setConnectionError(null)
      setShowConnectionStatus(false)
    }
  }, [isConnected])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background-surface">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href={`/t/${shortId}`}
                className="flex items-center gap-2 text-text-secondary hover:text-text-primary"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Back to Tournament</span>
              </Link>
              <div className="h-6 w-px bg-border"></div>
              <h1 className="text-xl font-semibold text-text-primary">
                Live Auction
              </h1>
            </div>

            {/* Connection Status */}
            <div className="flex items-center gap-4">
              {showConnectionStatus && (
                <div
                  className={`flex items-center gap-2 text-sm ${
                    isConnected ? 'text-brand' : 'text-warning'
                  }`}
                >
                  <div
                    className={`h-2 w-2 rounded-full ${
                      isConnected ? 'animate-pulse bg-brand' : 'bg-warning'
                    }`}
                  ></div>
                  <span>{isConnected ? 'Connected' : 'Connecting...'}</span>
                </div>
              )}

              {currentLot && (
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <ClockIcon className="h-4 w-4" />
                  <span>{formatTimeRemaining()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Connection Error */}
        {connectionError && (
          <div className="mb-6 rounded-lg border border-danger/20 bg-danger/10 p-4">
            <p className="text-danger">Connection Error: {connectionError}</p>
          </div>
        )}

        {/* Current Lot Section */}
        {currentLot ? (
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-text-primary">
                Current Lot
              </h2>
              <div className="flex items-center gap-4">
                <Timer
                  endTime={currentLot.endTime}
                  size="lg"
                  onTimeUp={() => console.log('Time up!')}
                />
              </div>
            </div>

            <LotCard
              player={currentLot.player}
              currentPrice={currentLot.currentPrice}
              basePrice={currentLot.basePrice}
              topBidder={
                topBid
                  ? {
                      clubName: topBid.club.name,
                      amount: topBid.amount,
                    }
                  : undefined
              }
              endTime={currentLot.endTime}
              status="active"
              className="ring-2 ring-brand/50"
            />

            {/* Current Bid Info */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="card text-center">
                <div className="mb-1 text-sm text-text-secondary">
                  Current Price
                </div>
                <div className="text-2xl font-bold text-text-primary">
                  {formatCurrency(currentLot.currentPrice)}
                </div>
              </div>

              <div className="card text-center">
                <div className="mb-1 text-sm text-text-secondary">
                  Leading Bidder
                </div>
                <div className="text-lg font-semibold text-brand">
                  {topBid ? topBid.club.name : 'No bids yet'}
                </div>
              </div>

              <div className="card text-center">
                <div className="mb-1 text-sm text-text-secondary">
                  Time Remaining
                </div>
                <div className="text-lg font-semibold text-warning">
                  {formatTimeRemaining()}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-8 py-12 text-center">
            <TrophyIcon className="mx-auto mb-4 h-16 w-16 text-text-secondary" />
            <h2 className="mb-2 text-2xl font-bold text-text-primary">
              No Active Lot
            </h2>
            <p className="text-text-secondary">
              {isConnected
                ? 'Waiting for the next player to go up for auction...'
                : 'Connecting to auction feed...'}
            </p>
          </div>
        )}

        {/* Live Updates Feed */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xl font-semibold text-text-primary">
              Live Updates
            </h3>

            {/* Placeholder for recent bids/activity */}
            <div className="space-y-4">
              {topBid ? (
                <div className="card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-text-primary">
                        Latest Bid
                      </p>
                      <p className="text-sm text-text-secondary">
                        {topBid.club.name} bid {formatCurrency(topBid.amount)}
                      </p>
                    </div>
                    <div className="text-sm text-text-secondary">
                      {new Date(topBid.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="card py-8 text-center">
                  <UsersIcon className="mx-auto mb-3 h-12 w-12 text-text-secondary" />
                  <p className="text-text-secondary">
                    No bids yet for the current lot
                  </p>
                </div>
              )}
            </div>

            {/* Viewer Notice */}
            <div className="mt-8 rounded-lg border border-info/20 bg-info/10 p-4">
              <p className="text-sm text-info">
                <strong>Viewer Mode:</strong> You're watching the live auction.
                Only registered club owners can place bids.
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Leaderboard */}
            <Leaderboard
              entries={leaderboard}
              maxBudget={10000} // This should come from tournament data
              title="Live Standings"
              className="sticky top-24"
            />

            {/* Quick Stats */}
            <div className="card sticky top-96">
              <h4 className="mb-3 font-semibold text-text-primary">
                Quick Stats
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Active Clubs</span>
                  <span className="text-text-primary">
                    {leaderboard.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Total Spent</span>
                  <span className="text-text-primary">
                    {formatCurrency(
                      leaderboard.reduce(
                        (sum, entry) => sum + entry.totalSpent,
                        0
                      )
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Players Sold</span>
                  <span className="text-text-primary">
                    {leaderboard.reduce(
                      (sum, entry) => sum + entry.playersWon,
                      0
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile-friendly bottom summary */}
        <div className="mt-8 border-t border-border pt-6 lg:hidden">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-text-primary">
                {leaderboard.length}
              </div>
              <div className="text-sm text-text-secondary">Active Clubs</div>
            </div>
            <div>
              <div className="text-lg font-bold text-text-primary">
                {leaderboard.reduce((sum, entry) => sum + entry.playersWon, 0)}
              </div>
              <div className="text-sm text-text-secondary">Players Sold</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
