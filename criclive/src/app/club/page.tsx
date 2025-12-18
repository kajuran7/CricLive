'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  PlusIcon,
  TrophyIcon,
  UsersIcon,
  CalendarIcon,
  PlayIcon,
  QrCodeIcon,
} from 'lucide-react'
import { BidPanel } from '@/components/ui/BidPanel'
import { BudgetPill } from '@/components/ui/BudgetPill'
import { useAuctionSocket } from '@/hooks/useAuctionSocket'

interface Club {
  id: string
  name: string
  tournament: {
    id: string
    shortId: string
    name: string
    status: string
  }
  currentBudget: number
  totalSpent: number
  playerCount: number
}

interface Player {
  id: string
  name: string
  age: number
  role: string
  status: 'pending' | 'approved'
  auctionPrice?: number
}

export default function ClubDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [clubs, setClubs] = useState<Club[]>([])
  const [selectedClub, setSelectedClub] = useState<Club | null>(null)
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [showPlayerForm, setShowPlayerForm] = useState(false)
  const [inviteLoading, setInviteLoading] = useState(false)
  const [playerLoading, setPlayerLoading] = useState(false)

  // Check for invite token in URL
  const token = searchParams.get('token')
  const type = searchParams.get('type')

  const {
    currentLot,
    topBid,
    placeBid,
    getMinimumBid,
    isLotActive,
    isConnected,
    timeRemaining,
    leaderboard,
  } = useAuctionSocket({
    tournamentShortId: selectedClub?.tournament.shortId || '',
    role: 'club_owner',
    token: 'club-token', // In real app, get from session
    onError: (error) => console.error('Auction error:', error),
    onBidSuccess: (bid) => {
      console.log('Bid placed successfully:', bid)
      // Update club budget
      if (selectedClub) {
        setSelectedClub({
          ...selectedClub,
          currentBudget: selectedClub.currentBudget - bid.amount,
          totalSpent: selectedClub.totalSpent + bid.amount,
        })
      }
    },
  })

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchClubs()
    }
  }, [session]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (token && type) {
      setShowInviteForm(true)
    }
  }, [token, type])

  useEffect(() => {
    if (selectedClub) {
      fetchPlayers()
    }
  }, [selectedClub])

  const fetchClubs = async () => {
    try {
      // Mock data - in real app, fetch from API
      setClubs([
        {
          id: '1',
          name: 'Mumbai Tigers',
          tournament: {
            id: '1',
            shortId: 'pcl2024',
            name: 'Premier Cricket League 2024',
            status: 'auction',
          },
          currentBudget: 5500,
          totalSpent: 4500,
          playerCount: 8,
        },
      ])

      // Auto-select first club
      const firstClub = clubs[0]
      if (firstClub) {
        setSelectedClub(firstClub)
      }
    } catch (error) {
      console.error('Failed to fetch clubs:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPlayers = async () => {
    try {
      // Mock data
      setPlayers([
        {
          id: '1',
          name: 'Rohit Sharma',
          age: 32,
          role: 'Batsman',
          status: 'approved',
          auctionPrice: 800,
        },
        {
          id: '2',
          name: 'Jasprit Bumrah',
          age: 28,
          role: 'Bowler',
          status: 'approved',
          auctionPrice: 750,
        },
        {
          id: '3',
          name: 'New Player',
          age: 25,
          role: 'All-Rounder',
          status: 'pending',
        },
      ])
    } catch (error) {
      console.error('Failed to fetch players:', error)
    }
  }

  const handleAcceptInvite = async (formData: FormData) => {
    if (!token) return

    setInviteLoading(true)
    try {
      const response = await fetch('/api/owners/accept-invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          clubName:
            type === 'registration' ? formData.get('clubName') : undefined,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        setShowInviteForm(false)

        if (result.type === 'registration') {
          // Add new club to list
          const newClub = {
            id: result.club.id,
            name: result.club.name,
            tournament: result.tournament,
            currentBudget: result.club.budget,
            totalSpent: 0,
            playerCount: 0,
          }
          setClubs([...clubs, newClub])
          setSelectedClub(newClub)
        } else if (result.type === 'auction') {
          // Redirect to auction
          router.push(result.auctionUrl)
        }
      } else {
        console.error('Failed to accept invite')
      }
    } catch (error) {
      console.error('Error accepting invite:', error)
    } finally {
      setInviteLoading(false)
    }
  }

  const handleAddPlayer = async (formData: FormData) => {
    if (!selectedClub) return

    setPlayerLoading(true)
    try {
      const response = await fetch('/api/registration/player', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.get('name'),
          age: parseInt(formData.get('age') as string),
          role: formData.get('role'),
          clubId: selectedClub.id,
          imageUrl: formData.get('imageUrl') || undefined,
          stats: {
            matches: parseInt(formData.get('matches') as string) || 0,
            runs: parseInt(formData.get('runs') as string) || 0,
            wickets: parseInt(formData.get('wickets') as string) || 0,
          },
        }),
      })

      if (response.ok) {
        const newPlayer = await response.json()
        setPlayers([...players, newPlayer])
        setShowPlayerForm(false)

        // Update club player count
        setSelectedClub({
          ...selectedClub,
          playerCount: selectedClub.playerCount + 1,
        })
      } else {
        console.error('Failed to add player')
      }
    } catch (error) {
      console.error('Error adding player:', error)
    } finally {
      setPlayerLoading(false)
    }
  }

  const handlePlaceBid = (amount: number) => {
    if (!selectedClub || !currentLot) return
    placeBid(amount, selectedClub.id)
  }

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

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
          <p className="text-text-secondary">Loading dashboard...</p>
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
            <div>
              <h1 className="text-3xl font-bold text-text-primary">
                Club Dashboard
              </h1>
              <p className="mt-1 text-text-secondary">
                Welcome back, {session?.user?.name || 'Club Owner'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {selectedClub && (
                <BudgetPill
                  totalBudget={10000} // Should come from tournament data
                  remainingBudget={selectedClub.currentBudget}
                  clubName={selectedClub.name}
                />
              )}
              <Link href="/" className="btn-secondary">
                View Tournaments
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Invite Modal */}
        {showInviteForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-lg bg-background-card p-6">
              <h3 className="mb-4 text-xl font-semibold text-text-primary">
                {type === 'registration'
                  ? 'Register Your Club'
                  : 'Join Auction'}
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAcceptInvite(new FormData(e.currentTarget))
                }}
              >
                {type === 'registration' && (
                  <div className="mb-4">
                    <label className="mb-1 block text-sm font-medium text-text-secondary">
                      Club Name
                    </label>
                    <input
                      type="text"
                      name="clubName"
                      required
                      className="input"
                      placeholder="Enter your club name"
                    />
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={inviteLoading}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {inviteLoading
                      ? 'Processing...'
                      : type === 'registration'
                        ? 'Register Club'
                        : 'Join Auction'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInviteForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Player Modal */}
        {showPlayerForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-background-card p-6">
              <h3 className="mb-4 text-xl font-semibold text-text-primary">
                Add New Player
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAddPlayer(new FormData(e.currentTarget))
                }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-text-secondary">
                      Player Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      className="input"
                      placeholder="Enter player name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-text-secondary">
                        Age
                      </label>
                      <input
                        type="number"
                        name="age"
                        required
                        min="16"
                        max="50"
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-text-secondary">
                        Role
                      </label>
                      <select name="role" required className="input">
                        <option value="">Select role</option>
                        <option value="Batsman">Batsman</option>
                        <option value="Bowler">Bowler</option>
                        <option value="All-Rounder">All-Rounder</option>
                        <option value="Wicket-Keeper">Wicket-Keeper</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-text-secondary">
                      Image URL (Optional)
                    </label>
                    <input
                      type="url"
                      name="imageUrl"
                      className="input"
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div className="border-t border-border pt-4">
                    <h4 className="mb-3 font-medium text-text-primary">
                      Career Stats (Optional)
                    </h4>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="mb-1 block text-xs text-text-secondary">
                          Matches
                        </label>
                        <input
                          type="number"
                          name="matches"
                          min="0"
                          className="input text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-text-secondary">
                          Runs
                        </label>
                        <input
                          type="number"
                          name="runs"
                          min="0"
                          className="input text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-text-secondary">
                          Wickets
                        </label>
                        <input
                          type="number"
                          name="wickets"
                          min="0"
                          className="input text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={playerLoading}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {playerLoading ? 'Adding...' : 'Add Player'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPlayerForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Club Selection */}
        {clubs.length === 0 ? (
          <div className="py-12 text-center">
            <TrophyIcon className="mx-auto mb-4 h-16 w-16 text-text-secondary" />
            <h3 className="mb-2 text-xl font-semibold text-text-primary">
              No clubs registered
            </h3>
            <p className="mb-6 text-text-secondary">
              Get a registration QR code from a tournament owner to register
              your club.
            </p>
            <div className="flex items-center justify-center gap-4">
              <QrCodeIcon className="h-6 w-6 text-text-secondary" />
              <span className="text-text-secondary">
                Scan QR code to get started
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Club Selector */}
            {clubs.length > 1 && (
              <div className="card">
                <h3 className="mb-3 font-semibold text-text-primary">
                  Select Club
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {clubs.map((club) => (
                    <button
                      key={club.id}
                      onClick={() => setSelectedClub(club)}
                      className={`rounded-lg border p-4 text-left transition-colors ${
                        selectedClub?.id === club.id
                          ? 'border-brand bg-brand/10'
                          : 'border-border hover:border-border-hover'
                      }`}
                    >
                      <div className="font-medium text-text-primary">
                        {club.name}
                      </div>
                      <div className="text-sm text-text-secondary">
                        {club.tournament.name}
                      </div>
                      <div className="mt-2 flex justify-between text-sm">
                        <span className="text-text-secondary">
                          Budget: {formatCurrency(club.currentBudget)}
                        </span>
                        <span className="text-text-secondary">
                          {club.playerCount} players
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedClub && (
              <>
                {/* Tournament Status */}
                <div className="card">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-text-primary">
                        {selectedClub.tournament.name}
                      </h3>
                      <p className="text-sm text-text-secondary">
                        Tournament Status: {selectedClub.tournament.status}
                      </p>
                    </div>
                    {selectedClub.tournament.status === 'auction' && (
                      <Link
                        href={`/t/${selectedClub.tournament.shortId}/auction`}
                        className="btn-primary flex items-center gap-2"
                      >
                        <PlayIcon className="h-4 w-4" />
                        Join Live Auction
                      </Link>
                    )}
                  </div>
                </div>

                {/* Navigation Tabs */}
                <div className="border-b border-border">
                  <nav className="flex space-x-8">
                    {[
                      { id: 'overview', label: 'Overview' },
                      { id: 'players', label: 'Players' },
                      { id: 'auction', label: 'Auction' },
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
                <div className="space-y-6">
                  {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                      <div className="card text-center">
                        <div className="text-2xl font-bold text-text-primary">
                          {selectedClub.playerCount}
                        </div>
                        <div className="text-sm text-text-secondary">
                          Players
                        </div>
                      </div>
                      <div className="card text-center">
                        <div className="text-2xl font-bold text-text-primary">
                          {formatCurrency(selectedClub.totalSpent)}
                        </div>
                        <div className="text-sm text-text-secondary">
                          Total Spent
                        </div>
                      </div>
                      <div className="card text-center">
                        <div className="text-2xl font-bold text-brand">
                          {formatCurrency(selectedClub.currentBudget)}
                        </div>
                        <div className="text-sm text-text-secondary">
                          Remaining Budget
                        </div>
                      </div>
                      <div className="card text-center">
                        <div className="text-2xl font-bold text-text-primary">
                          {players.filter((p) => p.auctionPrice).length}
                        </div>
                        <div className="text-sm text-text-secondary">
                          Players Won
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'players' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-text-primary">
                          Your Players
                        </h3>
                        {selectedClub.tournament.status ===
                          'open_registration' && (
                          <button
                            onClick={() => setShowPlayerForm(true)}
                            className="btn-primary flex items-center gap-2"
                          >
                            <PlusIcon className="h-4 w-4" />
                            Add Player
                          </button>
                        )}
                      </div>

                      {players.length === 0 ? (
                        <div className="py-8 text-center">
                          <UsersIcon className="mx-auto mb-3 h-12 w-12 text-text-secondary" />
                          <p className="mb-4 text-text-secondary">
                            No players registered yet
                          </p>
                          {selectedClub.tournament.status ===
                            'open_registration' && (
                            <button
                              onClick={() => setShowPlayerForm(true)}
                              className="btn-primary"
                            >
                              Add Your First Player
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                          {players.map((player) => (
                            <div key={player.id} className="card">
                              <div className="mb-3 flex items-start justify-between">
                                <div>
                                  <h4 className="font-semibold text-text-primary">
                                    {player.name}
                                  </h4>
                                  <p className="text-sm text-text-secondary">
                                    {player.age} years
                                  </p>
                                </div>
                                <div
                                  className={`rounded border px-2 py-1 text-xs font-medium ${getRoleColor(player.role)}`}
                                >
                                  {player.role}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-text-secondary">
                                    Status
                                  </span>
                                  <span
                                    className={`font-medium ${player.status === 'approved' ? 'text-brand' : 'text-warning'}`}
                                  >
                                    {player.status === 'approved'
                                      ? 'Approved'
                                      : 'Pending'}
                                  </span>
                                </div>

                                {player.auctionPrice && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">
                                      Auction Price
                                    </span>
                                    <span className="font-semibold text-text-primary">
                                      {formatCurrency(player.auctionPrice)}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'auction' && (
                    <div className="space-y-6">
                      {selectedClub.tournament.status === 'auction' ? (
                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                          {currentLot && isLotActive() ? (
                            <div className="space-y-6">
                              <div className="card">
                                <h3 className="mb-4 text-lg font-semibold text-text-primary">
                                  Current Lot
                                </h3>
                                <div className="space-y-3">
                                  <div>
                                    <div className="font-medium text-text-primary">
                                      {currentLot.player.name}
                                    </div>
                                    <div className="text-sm text-text-secondary">
                                      {currentLot.player.role},{' '}
                                      {currentLot.player.age} years
                                    </div>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Current Price
                                    </span>
                                    <span className="font-semibold text-text-primary">
                                      {formatCurrency(currentLot.currentPrice)}
                                    </span>
                                  </div>
                                  {topBid && (
                                    <div className="flex justify-between">
                                      <span className="text-text-secondary">
                                        Leading Bidder
                                      </span>
                                      <span className="text-brand">
                                        {topBid.club.name}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <BidPanel
                                currentPrice={currentLot.currentPrice}
                                minimumBid={getMinimumBid()}
                                increment={50} // Should come from tournament settings
                                maxBudget={10000} // Should come from tournament data
                                remainingBudget={selectedClub.currentBudget}
                                onPlaceBid={handlePlaceBid}
                                disabled={!isConnected}
                              />
                            </div>
                          ) : (
                            <div className="py-8 text-center">
                              <TrophyIcon className="mx-auto mb-3 h-12 w-12 text-text-secondary" />
                              <h4 className="mb-2 text-lg font-semibold text-text-primary">
                                No Active Lot
                              </h4>
                              <p className="text-text-secondary">
                                Waiting for the next player to go up for
                                auction...
                              </p>
                            </div>
                          )}

                          <div className="space-y-6">
                            <div className="card">
                              <h4 className="mb-3 font-semibold text-text-primary">
                                Budget Status
                              </h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-text-secondary">
                                    Total Budget
                                  </span>
                                  <span className="text-text-primary">
                                    ₹10,000
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-text-secondary">
                                    Spent
                                  </span>
                                  <span className="text-text-primary">
                                    {formatCurrency(selectedClub.totalSpent)}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-text-secondary">
                                    Remaining
                                  </span>
                                  <span className="font-semibold text-brand">
                                    {formatCurrency(selectedClub.currentBudget)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="card">
                              <h4 className="mb-3 font-semibold text-text-primary">
                                Connection Status
                              </h4>
                              <div className="flex items-center gap-2">
                                <div
                                  className={`h-3 w-3 rounded-full ${isConnected ? 'animate-pulse bg-brand' : 'bg-danger'}`}
                                ></div>
                                <span className="text-text-primary">
                                  {isConnected
                                    ? 'Connected to auction'
                                    : 'Disconnected'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="py-12 text-center">
                          <CalendarIcon className="mx-auto mb-4 h-16 w-16 text-text-secondary" />
                          <h3 className="mb-2 text-xl font-semibold text-text-primary">
                            Auction Not Started
                          </h3>
                          <p className="mb-6 text-text-secondary">
                            The auction will begin once the tournament owner
                            starts it.
                          </p>
                          <p className="text-sm text-text-secondary">
                            Current status: {selectedClub.tournament.status}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
