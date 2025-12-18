'use client'

import { useState } from 'react'
import { PlusIcon, MinusIcon, TrendingUpIcon } from 'lucide-react'

interface BidPanelProps {
  currentPrice?: number
  currentBid?: number
  minimumBid?: number
  increment?: number
  maxBudget?: number
  remainingBudget: number
  bidAmount?: string
  onBidAmountChange?: (value: string) => void
  onPlaceBid?: (amount: number) => void
  onBid?: () => void
  isPlacingBid?: boolean
  bidding?: boolean
  error?: string | null
  disabled?: boolean
  className?: string
}

export function BidPanel({
  currentPrice,
  currentBid,
  minimumBid = 1000,
  increment = 1000,
  maxBudget,
  remainingBudget,
  bidAmount: externalBidAmount,
  onBidAmountChange,
  onPlaceBid,
  onBid,
  isPlacingBid = false,
  bidding = false,
  error,
  disabled = false,
  className = '',
}: BidPanelProps) {
  const [internalBidAmount, setInternalBidAmount] = useState(minimumBid)

  // Use external bid amount if provided, otherwise use internal state
  const bidAmount = externalBidAmount || internalBidAmount.toString()
  const setBidAmount =
    onBidAmountChange ||
    ((value: string | number) =>
      setInternalBidAmount(
        typeof value === 'string' ? parseInt(value) || minimumBid : value
      ))

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const handleIncrease = () => {
    const currentAmount = parseInt(bidAmount) || minimumBid
    const newAmount = currentAmount + increment
    if (newAmount <= remainingBudget) {
      setBidAmount(newAmount.toString())
    }
  }

  const handleDecrease = () => {
    const currentAmount = parseInt(bidAmount) || minimumBid
    const newAmount = currentAmount - increment
    if (newAmount >= minimumBid) {
      setBidAmount(newAmount.toString())
    }
  }

  const handleQuickBid = (amount: number) => {
    if (amount <= remainingBudget) {
      setBidAmount(amount.toString())
    }
  }

  const handlePlaceBid = () => {
    const amount = parseInt(bidAmount) || minimumBid
    if (amount >= minimumBid && amount <= remainingBudget && !disabled) {
      if (onPlaceBid) {
        onPlaceBid(amount)
      } else if (onBid) {
        onBid()
      }
    }
  }

  const currentAmount = parseInt(bidAmount) || minimumBid
  const canIncrease = currentAmount + increment <= remainingBudget
  const canDecrease = currentAmount - increment >= minimumBid
  const canPlaceBid =
    currentAmount >= minimumBid && currentAmount <= remainingBudget && !disabled

  // Quick bid options
  const quickBidAmounts = [
    minimumBid,
    minimumBid + increment,
    minimumBid + increment * 2,
    minimumBid + increment * 5,
  ].filter((amount) => amount <= remainingBudget && amount !== currentAmount)

  return (
    <div className={`card p-6 ${className}`}>
      <div className="mb-6">
        <h3 className="mb-2 text-lg font-semibold text-text-primary">
          Place Your Bid
        </h3>

        {/* Current price and minimum bid info */}
        <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-text-secondary">Current Price:</span>
            <div className="font-semibold text-text-primary">
              {formatCurrency(currentBid || currentPrice || 0)}
            </div>
          </div>
          <div>
            <span className="text-text-secondary">Minimum Bid:</span>
            <div className="font-semibold text-brand">
              {formatCurrency(minimumBid)}
            </div>
          </div>
        </div>

        {/* Budget info */}
        <div className="mb-4 rounded-lg bg-background-surface p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Remaining Budget:</span>
            <span className="font-semibold text-text-primary">
              {formatCurrency(remainingBudget)}
            </span>
          </div>
          {maxBudget && (
            <div className="mt-2 h-2 w-full rounded-full bg-background">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-brand to-brand-hover"
                style={{
                  width: `${((maxBudget - remainingBudget) / maxBudget) * 100}%`,
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bid amount selector */}
      <div className="mb-6">
        <label className="mb-3 block text-sm font-medium text-text-secondary">
          Your Bid Amount
        </label>

        <div className="mb-4 flex items-center gap-3">
          <button
            onClick={handleDecrease}
            disabled={!canDecrease || disabled}
            className="btn-secondary p-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MinusIcon className="h-4 w-4" />
          </button>

          <div className="flex-1 text-center">
            <div className="text-2xl font-bold text-text-primary">
              {formatCurrency(parseInt(bidAmount) || 0)}
            </div>
            <div className="text-xs text-text-secondary">
              +
              {formatCurrency((parseInt(bidAmount) || 0) - (currentPrice || 0))}{' '}
              from current
            </div>
          </div>

          <button
            onClick={handleIncrease}
            disabled={!canIncrease || disabled}
            className="btn-secondary p-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Manual input */}
        <div className="mb-4">
          <input
            type="number"
            value={bidAmount}
            onChange={(e) => {
              const value = parseInt(e.target.value) || 0
              if (value >= minimumBid && value <= remainingBudget) {
                setBidAmount(value.toString())
              }
            }}
            min={minimumBid}
            max={remainingBudget}
            step={increment}
            disabled={disabled}
            className="input text-center text-lg font-semibold"
            placeholder="Enter bid amount"
          />
        </div>

        {/* Quick bid buttons */}
        {quickBidAmounts.length > 0 && (
          <div className="mb-4">
            <div className="mb-2 text-xs text-text-secondary">Quick bids:</div>
            <div className="flex flex-wrap gap-2">
              {quickBidAmounts.map((amount) => (
                <button
                  key={amount}
                  onClick={() => handleQuickBid(amount)}
                  disabled={disabled}
                  className="btn-secondary px-3 py-1 text-xs disabled:opacity-50"
                >
                  {formatCurrency(amount)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Place bid button */}
      <button
        onClick={handlePlaceBid}
        disabled={!canPlaceBid || isPlacingBid}
        className="btn-primary flex w-full items-center justify-center gap-2 py-3 text-lg font-semibold disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPlacingBid ? (
          <>
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Placing Bid...
          </>
        ) : (
          <>
            <TrendingUpIcon className="h-5 w-5" />
            Place Bid - {formatCurrency(parseInt(bidAmount) || 0)}
          </>
        )}
      </button>

      {/* Warnings */}
      {(parseInt(bidAmount) || 0) > remainingBudget && (
        <div className="mt-3 rounded-md border border-danger/20 bg-danger/10 p-3">
          <p className="text-sm text-danger">
            Bid amount exceeds your remaining budget of{' '}
            {formatCurrency(remainingBudget)}
          </p>
        </div>
      )}

      {(parseInt(bidAmount) || 0) < minimumBid && (
        <div className="mt-3 rounded-md border border-warning/20 bg-warning/10 p-3">
          <p className="text-sm text-warning">
            Minimum bid is {formatCurrency(minimumBid)}
          </p>
        </div>
      )}
    </div>
  )
}
