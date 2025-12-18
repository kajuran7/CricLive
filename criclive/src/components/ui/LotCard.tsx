'use client'

import { UserIcon, CalendarIcon, TrophyIcon, BarChart3Icon } from 'lucide-react'
import Image from 'next/image'
import { Timer } from './Timer'

interface Player {
  _id: string
  name: string
  age: number
  role: string
  image_url?: string
  stats?: {
    matches?: number
    runs?: number
    wickets?: number
    average?: number
  }
}

interface LotCardProps {
  player: Player
  currentPrice: number
  basePrice: number
  topBidder?: {
    clubName: string
    amount: number
  }
  endTime?: Date | string
  status: 'queued' | 'active' | 'sold' | 'unsold' | 'pending' | 'expired'
  onTimeUp?: () => void
  className?: string
}

export function LotCard({
  player,
  currentPrice,
  basePrice,
  topBidder,
  endTime,
  status,
  onTimeUp,
  className = '',
}: LotCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'batsman':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'bowler':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'all-rounder':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      case 'wicket-keeper':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case 'active':
        return (
          <div className="flex items-center gap-2 rounded-full border border-brand/30 bg-brand/20 px-3 py-1 text-sm font-medium text-brand">
            <div className="h-2 w-2 animate-pulse rounded-full bg-brand" />
            Live Auction
          </div>
        )
      case 'sold':
        return (
          <div className="rounded-full border border-green-500/30 bg-green-500/20 px-3 py-1 text-sm font-medium text-green-400">
            SOLD
          </div>
        )
      case 'unsold':
        return (
          <div className="rounded-full border border-gray-500/30 bg-gray-500/20 px-3 py-1 text-sm font-medium text-gray-400">
            UNSOLD
          </div>
        )
      case 'queued':
        return (
          <div className="rounded-full border border-warning/30 bg-warning/20 px-3 py-1 text-sm font-medium text-warning">
            QUEUED
          </div>
        )
      case 'pending':
        return (
          <div className="rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1 text-sm font-medium text-blue-400">
            PENDING
          </div>
        )
      case 'expired':
        return (
          <div className="rounded-full border border-gray-500/30 bg-gray-500/20 px-3 py-1 text-sm font-medium text-gray-400">
            EXPIRED
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div
      className={`card p-6 ${status === 'active' ? 'ring-2 ring-brand/50' : ''} ${className}`}
    >
      {/* Header with status and timer */}
      <div className="mb-4 flex items-center justify-between">
        {getStatusBadge()}
        {status === 'active' && endTime && (
          <Timer endTime={endTime} onTimeUp={onTimeUp} size="sm" />
        )}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Player Image */}
        <div className="flex-shrink-0">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg bg-background-surface lg:h-32 lg:w-32">
            {player.image_url ? (
              <Image
                src={player.image_url}
                alt={player.name}
                width={128}
                height={128}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserIcon className="h-12 w-12 text-text-secondary" />
            )}
          </div>
        </div>

        {/* Player Info */}
        <div className="flex-1">
          <div className="mb-3">
            <h3 className="mb-1 text-xl font-bold text-text-primary">
              {player.name}
            </h3>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-text-secondary">
                <CalendarIcon className="h-4 w-4" />
                <span>{player.age} years</span>
              </div>
              <div
                className={`rounded border px-2 py-1 text-xs font-medium ${getRoleColor(player.role)}`}
              >
                {player.role}
              </div>
            </div>
          </div>

          {/* Player Stats */}
          {player.stats && (
            <div className="mb-4">
              <div className="mb-2 flex items-center gap-1">
                <BarChart3Icon className="h-4 w-4 text-text-secondary" />
                <span className="text-sm font-medium text-text-secondary">
                  Career Stats
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm lg:grid-cols-4">
                <div>
                  <div className="text-text-secondary">Matches</div>
                  <div className="font-semibold text-text-primary">
                    {player.stats.matches || 0}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Runs</div>
                  <div className="font-semibold text-text-primary">
                    {player.stats.runs || 0}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Wickets</div>
                  <div className="font-semibold text-text-primary">
                    {player.stats.wickets || 0}
                  </div>
                </div>
                <div>
                  <div className="text-text-secondary">Average</div>
                  <div className="font-semibold text-text-primary">
                    {player.stats.average?.toFixed(1) || '0.0'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pricing Info */}
        <div className="flex-shrink-0 lg:w-48">
          <div className="rounded-lg bg-background-surface p-4">
            <div className="text-center">
              <div className="mb-1 text-sm text-text-secondary">
                Current Price
              </div>
              <div className="mb-3 text-2xl font-bold text-text-primary">
                {formatCurrency(currentPrice)}
              </div>

              {topBidder && (
                <div className="mb-3 rounded border bg-background p-2">
                  <div className="text-xs text-text-secondary">
                    Leading Bidder
                  </div>
                  <div className="font-medium text-text-primary">
                    {topBidder.clubName}
                  </div>
                  <div className="text-sm text-brand">
                    {formatCurrency(topBidder.amount)}
                  </div>
                </div>
              )}

              <div className="text-xs text-text-secondary">
                Base Price: {formatCurrency(basePrice)}
              </div>

              {currentPrice > basePrice && (
                <div className="mt-1 text-xs text-brand">
                  +{formatCurrency(currentPrice - basePrice)} increase
                </div>
              )}
            </div>
          </div>

          {status === 'sold' && topBidder && (
            <div className="mt-3 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-center">
              <TrophyIcon className="mx-auto mb-1 h-5 w-5 text-green-400" />
              <div className="text-sm font-medium text-green-400">Won by</div>
              <div className="text-sm text-text-primary">
                {topBidder.clubName}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
