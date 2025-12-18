'use client'

import { WalletIcon, AlertTriangleIcon } from 'lucide-react'

interface BudgetPillProps {
  totalBudget?: number
  remainingBudget: number
  currentBudget?: number
  clubName?: string
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  showPercentage?: boolean
  className?: string
}

export function BudgetPill({
  totalBudget,
  remainingBudget,
  currentBudget,
  clubName,
  size = 'md',
  showIcon = true,
  showPercentage = true,
  className = '',
}: BudgetPillProps) {
  // Use currentBudget if totalBudget is not provided
  const effectiveTotalBudget = totalBudget || currentBudget || remainingBudget
  const spentBudget = effectiveTotalBudget - remainingBudget
  const spentPercentage = (spentBudget / effectiveTotalBudget) * 100
  const remainingPercentage = 100 - spentPercentage

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getBudgetStatus = () => {
    if (remainingPercentage <= 10) return 'critical'
    if (remainingPercentage <= 25) return 'warning'
    if (remainingPercentage <= 50) return 'moderate'
    return 'healthy'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'bg-danger/20 text-danger border-danger/30'
      case 'warning':
        return 'bg-warning/20 text-warning border-warning/30'
      case 'moderate':
        return 'bg-info/20 text-info border-info/30'
      default:
        return 'bg-brand/20 text-brand border-brand/30'
    }
  }

  const getProgressColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'from-danger to-red-600'
      case 'warning':
        return 'from-warning to-yellow-600'
      case 'moderate':
        return 'from-info to-blue-600'
      default:
        return 'from-brand to-brand-hover'
    }
  }

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-sm'
      case 'lg':
        return 'px-6 py-3 text-lg'
      default:
        return 'px-4 py-2 text-base'
    }
  }

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4'
      case 'lg':
        return 'w-6 h-6'
      default:
        return 'w-5 h-5'
    }
  }

  const status = getBudgetStatus()

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border font-medium ${getSizeClasses()} ${getStatusColor(status)} ${className}`}
    >
      {showIcon && (
        <div className="flex items-center">
          {status === 'critical' || status === 'warning' ? (
            <AlertTriangleIcon className={getIconSize()} />
          ) : (
            <WalletIcon className={getIconSize()} />
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        {clubName && <span className="font-semibold">{clubName}:</span>}

        <span>{formatCurrency(remainingBudget)}</span>

        {showPercentage && (
          <span className="text-xs opacity-75">
            ({remainingPercentage.toFixed(0)}%)
          </span>
        )}
      </div>

      {/* Progress indicator for larger sizes */}
      {size !== 'sm' && (
        <div className="relative h-2 w-12 overflow-hidden rounded-full bg-background">
          <div
            className={`absolute left-0 top-0 h-full bg-gradient-to-r ${getProgressColor(status)} transition-all duration-300`}
            style={{ width: `${spentPercentage}%` }}
          />
        </div>
      )}
    </div>
  )
}

interface BudgetDetailsProps {
  totalBudget: number
  remainingBudget: number
  clubName: string
  playersOwned?: number
  className?: string
}

export function BudgetDetails({
  totalBudget,
  remainingBudget,
  clubName,
  playersOwned = 0,
  className = '',
}: BudgetDetailsProps) {
  const spentBudget = totalBudget - remainingBudget
  const spentPercentage = (spentBudget / totalBudget) * 100

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className={`card p-4 ${className}`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-text-primary">{clubName}</h3>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <WalletIcon className="h-4 w-4" />
          Budget Status
        </div>
      </div>

      <div className="space-y-3">
        {/* Budget breakdown */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-text-secondary">Total Budget</div>
            <div className="font-semibold text-text-primary">
              {formatCurrency(totalBudget)}
            </div>
          </div>
          <div>
            <div className="text-text-secondary">Players Owned</div>
            <div className="font-semibold text-text-primary">
              {playersOwned}
            </div>
          </div>
          <div>
            <div className="text-text-secondary">Spent</div>
            <div className="font-semibold text-danger">
              {formatCurrency(spentBudget)}
            </div>
          </div>
          <div>
            <div className="text-text-secondary">Remaining</div>
            <div className="font-semibold text-brand">
              {formatCurrency(remainingBudget)}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="mb-1 flex justify-between text-xs text-text-secondary">
            <span>Budget Used</span>
            <span>{spentPercentage.toFixed(1)}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-background-surface">
            <div
              className="h-full bg-gradient-to-r from-brand to-brand-hover transition-all duration-300"
              style={{ width: `${spentPercentage}%` }}
            />
          </div>
        </div>

        {/* Average per player */}
        {playersOwned > 0 && (
          <div className="border-t border-border pt-2 text-sm">
            <div className="text-text-secondary">Average per player</div>
            <div className="font-semibold text-text-primary">
              {formatCurrency(spentBudget / playersOwned)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
