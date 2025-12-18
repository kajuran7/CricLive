'use client'

import { TrophyIcon, UsersIcon } from 'lucide-react'

interface LeaderboardEntry {
  clubId: string
  clubName: string
  totalSpent: number
  remainingBudget: number
  playersWon: number
}

interface LeaderboardProps {
  entries?: LeaderboardEntry[]
  clubs?: any[]
  maxBudget?: number
  selectedClubId?: string
  title?: string
  showRank?: boolean
  className?: string
}

export function Leaderboard({
  entries,
  clubs,
  maxBudget = 1000000,
  selectedClubId,
  title = 'Leaderboard',
  showRank = true,
  className = '',
}: LeaderboardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getSpendingPercentage = (spent: number) => {
    return (spent / maxBudget) * 100
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <TrophyIcon className="h-5 w-5 text-yellow-500" />
      case 2:
        return <TrophyIcon className="h-5 w-5 text-gray-400" />
      case 3:
        return <TrophyIcon className="h-5 w-5 text-amber-600" />
      default:
        return (
          <span className="flex h-5 w-5 items-center justify-center text-sm font-medium text-text-secondary">
            {rank}
          </span>
        )
    }
  }

  return (
    <div className={`card ${className}`}>
      <div className="mb-4 flex items-center gap-2">
        <TrophyIcon className="h-5 w-5 text-brand" />
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
      </div>

      {entries?.length === 0 && clubs?.length === 0 ? (
        <div className="py-8 text-center">
          <UsersIcon className="mx-auto mb-3 h-12 w-12 text-text-secondary" />
          <p className="text-text-secondary">No clubs registered yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {(entries || clubs || []).map((entry: any, index: number) => {
            const rank = index + 1
            const totalSpent =
              entry.totalSpent ||
              entry.currentBudget - entry.remainingBudget ||
              0
            const spendingPercentage = getSpendingPercentage(totalSpent)
            const isSelected = selectedClubId && entry._id === selectedClubId

            return (
              <div
                key={entry._id || entry.clubId}
                className={`rounded-lg border bg-background-surface p-4 transition-colors ${
                  isSelected
                    ? 'border-brand bg-brand/5'
                    : 'border-border hover:border-border-hover'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {showRank && getRankIcon(rank)}
                    <div>
                      <h4 className="font-medium text-text-primary">
                        {entry.name || entry.clubName}
                      </h4>
                      <div className="flex items-center gap-4 text-sm text-text-secondary">
                        <span>Players: {entry.playersWon || 0}</span>
                        <span>
                          Remaining:{' '}
                          {formatCurrency(entry.remainingBudget || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-text-primary">
                      {formatCurrency(totalSpent)}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {spendingPercentage.toFixed(1)}% of budget
                    </div>
                  </div>
                </div>

                {/* Spending Progress Bar */}
                <div className="h-2 w-full rounded-full bg-background">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-brand to-brand-hover transition-all duration-300"
                    style={{ width: `${Math.min(spendingPercentage, 100)}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Summary */}
      {((entries && entries.length > 0) || (clubs && clubs.length > 0)) && (
        <div className="mt-6 border-t border-border pt-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-text-secondary">Total Clubs:</span>
              <span className="ml-2 font-medium text-text-primary">
                {(entries || clubs || []).length}
              </span>
            </div>
            <div>
              <span className="text-text-secondary">Total Spent:</span>
              <span className="ml-2 font-medium text-text-primary">
                {formatCurrency(
                  (entries || clubs || []).reduce(
                    (sum: number, entry: any) =>
                      sum +
                      (entry.totalSpent ||
                        entry.currentBudget - entry.remainingBudget ||
                        0),
                    0
                  )
                )}
              </span>
            </div>
            <div>
              <span className="text-text-secondary">Players Sold:</span>
              <span className="ml-2 font-medium text-text-primary">
                {(entries || clubs || []).reduce(
                  (sum: number, entry: any) => sum + (entry.playersWon || 0),
                  0
                )}
              </span>
            </div>
            <div>
              <span className="text-text-secondary">Budget Pool:</span>
              <span className="ml-2 font-medium text-text-primary">
                {formatCurrency(maxBudget * (entries || clubs || []).length)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
