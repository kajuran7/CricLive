'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useAuctionSocket } from '@/hooks/useAuctionSocket'
import { Timer } from '@/components/ui/Timer'
import { BidPanel } from '@/components/ui/BidPanel'
import { Leaderboard } from '@/components/ui/Leaderboard'
import { LotCard } from '@/components/ui/LotCard'
import { BudgetPill } from '@/components/ui/BudgetPill'
import { ClockIcon, UsersIcon, GavelIcon, TrendingUpIcon } from 'lucide-react'

interface AuctionLot {
  _id: string
  name: string
  description: string
  startingBid: number
  currentBid: number
  imageUrl?: string
  endTime: string
  status: 'pending' | 'active' | 'sold' | 'expired'
  bids: Array<{
    _id: string
    bidder: {
      _id: string
      name: string
      club: string
    }
    amount: number
    timestamp: string
  }>
}

interface Club {
  _id: string
  name: string
  currentBudget: number
  remainingBudget: number
}

export default function LiveAuctionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [auction, setAuction] = useState<any>(null)
  const [currentLot, setCurrentLot] = useState<AuctionLot | null>(null)
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [selectedClub, setSelectedClub] = useState<Club | null>(null)
  const [bidAmount, setBidAmount] = useState<string>('')
  const [bidding, setBidding] = useState(false)
  const [showBidHistory, setShowBidHistory] = useState(false)

  const auctionId = useRef<string>('')

  const updateLeaderboard = useCallback(() => {
    const sorted = [...clubs].sort((a, b) => b.currentBudget - a.currentBudget)
    setLeaderboard(sorted)
  }, [clubs])

  const fetchAuctionData = useCallback(async () => {
    try {
      setLoading(true)

      // Fetch auction details
      const auctionResponse = await fetch(`/api/auctions/${auctionId.current}`)
      if (auctionResponse.ok) {
        const auctionData = await auctionResponse.json()
        setAuction(auctionData)
      }

      // Fetch current lot
      const lotResponse = await fetch(
        `/api/auctions/${auctionId.current}/current-lot`
      )
      if (lotResponse.ok) {
        const lotData = await lotResponse.json()
        setCurrentLot(lotData.lot)
        setTimeRemaining(lotData.timeRemaining)
      }

      // Fetch clubs/teams
      const clubsResponse = await fetch(
        `/api/auctions/${auctionId.current}/clubs`
      )
      if (clubsResponse.ok) {
        const clubsData = await clubsResponse.json()
        setClubs(clubsData)
        updateLeaderboard()
      }
    } catch (error) {
      console.error('Error fetching auction data:', error)
      setError('Failed to load auction data')
    } finally {
      setLoading(false)
    }
  }, [updateLeaderboard])

  // Socket connection for real-time updates
  const {
    isConnected,
    placeBid,
    currentLot: socketLot,
    timeRemaining: socketTimeRemaining,
  } = useAuctionSocket({
    tournamentShortId: auctionId.current,
    role: 'club_owner',
    onError: (error) => setError(error),
    onBidSuccess: () => {
      setBidAmount('')
      fetchAuctionData()
    },
  })

  useEffect(() => {
    const loadParams = async () => {
      const resolvedParams = await params
      auctionId.current = resolvedParams.id
      fetchAuctionData()
    }
    loadParams()
  }, [params, fetchAuctionData])

  // Update local state when socket data changes
  useEffect(() => {
    if (socketLot) {
      // Convert socket lot format to page format
      const convertedLot: AuctionLot = {
        _id: socketLot.id,
        name: socketLot.player.name,
        description: `${socketLot.player.role} - ${socketLot.player.age} years`,
        startingBid: socketLot.basePrice,
        currentBid: socketLot.currentPrice,
        imageUrl: socketLot.player.image_url,
        endTime: socketLot.endTime.toISOString(),
        status: 'active',
        bids: [],
      }
      setCurrentLot(convertedLot)
    }
    if (socketTimeRemaining !== undefined) {
      setTimeRemaining(socketTimeRemaining)
    }
  }, [socketLot, socketTimeRemaining])

  const handleBid = async () => {
    if (!selectedClub || !currentLot) return

    const amount = parseFloat(bidAmount)
    if (isNaN(amount) || amount <= currentLot.currentBid) {
      setError('Bid must be higher than current bid')
      return
    }

    if (amount > selectedClub.remainingBudget) {
      setError('Insufficient budget')
      return
    }

    setBidding(true)
    setError(null)

    try {
      // Use the socket hook's placeBid function
      placeBid(amount, selectedClub._id)
      setBidAmount('')
    } catch (error) {
      console.error('Bid error:', error)
      setError('Failed to place bid')
    } finally {
      setBidding(false)
    }
  }

  const handleClubSelect = (club: Club) => {
    setSelectedClub(club)
    setError(null)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
          <p className="text-text-secondary">Loading auction...</p>
        </div>
      </div>
    )
  }

  if (!session?.user) {
    router.push('/login')
    return null
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-danger/10">
            <GavelIcon className="h-8 w-8 text-danger" />
          </div>
          <h2 className="mb-2 text-xl font-semibold text-text-primary">
            Auction Error
          </h2>
          <p className="mb-4 text-text-secondary">{error}</p>
          <button
            onClick={() => router.push('/auctions')}
            className="btn-primary"
          >
            Back to Auctions
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-surface border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <GavelIcon className="h-6 w-6 text-brand" />
                <h1 className="text-xl font-bold text-text-primary">
                  {auction?.name || 'Live Auction'}
                </h1>
              </div>
              <div className="flex items-center space-x-2 text-sm text-text-secondary">
                <div
                  className={`h-2 w-2 rounded-full ${isConnected ? 'bg-success' : 'bg-danger'}`}
                ></div>
                <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <UsersIcon className="h-4 w-4 text-text-secondary" />
                <span className="text-sm text-text-secondary">
                  {clubs.length} Teams
                </span>
              </div>
              <button
                onClick={() => router.push('/auctions')}
                className="btn-secondary"
              >
                Exit Auction
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main Auction Area */}
          <div className="space-y-6 lg:col-span-2">
            {/* Current Lot */}
            {currentLot ? (
              <div className="card">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-text-primary">
                    Current Lot
                  </h2>
                  <Timer
                    endTime={currentLot.endTime}
                    onTimeUp={() =>
                      setCurrentLot((prev) =>
                        prev ? { ...prev, status: 'expired' } : null
                      )
                    }
                  />
                </div>

                <LotCard
                  player={{
                    _id: currentLot._id,
                    name: currentLot.name,
                    age: 25, // Default age since we don't have it in the lot
                    role: currentLot.description.split(' - ')[0] || 'player',
                    image_url: currentLot.imageUrl,
                  }}
                  currentPrice={currentLot.currentBid}
                  basePrice={currentLot.startingBid}
                  endTime={currentLot.endTime}
                  status={currentLot.status}
                  onTimeUp={() =>
                    setCurrentLot((prev) =>
                      prev ? { ...prev, status: 'expired' } : null
                    )
                  }
                />

                {/* Bid History Toggle */}
                <div className="mt-4">
                  <button
                    onClick={() => setShowBidHistory(!showBidHistory)}
                    className="flex items-center space-x-2 text-sm text-text-secondary hover:text-text-primary"
                  >
                    <TrendingUpIcon className="h-4 w-4" />
                    <span>{showBidHistory ? 'Hide' : 'Show'} Bid History</span>
                  </button>
                </div>

                {/* Bid History */}
                {showBidHistory && currentLot.bids.length > 0 && (
                  <div className="bg-surface mt-4 rounded-lg p-4">
                    <h3 className="mb-3 font-medium text-text-primary">
                      Bid History
                    </h3>
                    <div className="max-h-40 space-y-2 overflow-y-auto">
                      {currentLot.bids
                        .slice()
                        .reverse()
                        .map((bid: any) => (
                          <div
                            key={bid._id}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="text-text-secondary">
                              {bid.bidder.name}
                            </span>
                            <span className="font-medium text-text-primary">
                              ${bid.amount}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="card py-12 text-center">
                <GavelIcon className="mx-auto mb-4 h-12 w-12 text-text-secondary" />
                <h2 className="mb-2 text-lg font-semibold text-text-primary">
                  No Active Lot
                </h2>
                <p className="text-text-secondary">
                  Waiting for the next lot to begin...
                </p>
              </div>
            )}

            {/* Club Selection */}
            <div className="card">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">
                Select Your Club
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {clubs.map((club) => (
                  <button
                    key={club._id}
                    onClick={() => handleClubSelect(club)}
                    className={`rounded-lg border p-4 text-left transition-colors ${
                      selectedClub?._id === club._id
                        ? 'border-brand bg-brand/5'
                        : 'hover:bg-surface border-border'
                    }`}
                  >
                    <h3 className="font-medium text-text-primary">
                      {club.name}
                    </h3>
                    <div className="mt-2 space-y-1">
                      <BudgetPill
                        currentBudget={club.currentBudget}
                        remainingBudget={club.remainingBudget}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Bidding Panel */}
            {selectedClub && currentLot && currentLot.status === 'active' && (
              <BidPanel
                currentBid={currentLot.currentBid}
                remainingBudget={selectedClub.remainingBudget}
                bidAmount={bidAmount}
                onBidAmountChange={setBidAmount}
                onBid={handleBid}
                bidding={bidding}
                error={error}
              />
            )}

            {/* Leaderboard */}
            <Leaderboard
              clubs={leaderboard}
              selectedClubId={selectedClub?._id}
            />

            {/* Auction Info */}
            <div className="card">
              <h3 className="mb-3 font-semibold text-text-primary">
                Auction Info
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Status:</span>
                  <span
                    className={`font-medium ${
                      auction?.status === 'active'
                        ? 'text-success'
                        : 'text-warning'
                    }`}
                  >
                    {auction?.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Total Lots:</span>
                  <span className="font-medium text-text-primary">
                    {auction?.totalLots || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Sold Lots:</span>
                  <span className="font-medium text-text-primary">
                    {auction?.soldLots || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Total Raised:</span>
                  <span className="font-medium text-text-primary">
                    ${auction?.totalRaised || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
