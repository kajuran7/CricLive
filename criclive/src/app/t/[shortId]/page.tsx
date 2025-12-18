'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  TrophyIcon,
  UsersIcon,
  CalendarIcon,
  PlayIcon,
  ClockIcon,
  UserIcon,
} from 'lucide-react'
import { Leaderboard } from '@/components/ui/Leaderboard'

interface Tournament {
  id: string
  shortId: string
  name: string
  description?: string
  status: 'draft' | 'open_registration' | 'auction' | 'closed'
  budgetPerClub: number
  maxPlayersPerClub: number
  owner: {
    name: string
    email: string
  }
  createdAt: string
}

interface Club {
  id: string
  name: string
  owner: string
  playerCount: number
  totalSpent: number
  remainingBudget: number
  playersWon: number
}

interface Player {
  id: string
  name: string
  age: number
  role: string
  club?: {
    name: string
  }
  stats?: {
    matches: number
    runs: number
    wickets: number
    average: number
  }
  status: string
}

export default function TournamentPage() {
  const params = useParams()
  const shortId = params.shortId as string

  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [clubs, setClubs] = useState<Club[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (shortId) {
      fetchTournamentData()
    }
  }, [shortId]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTournamentData = async () => {
    try {
      // Fetch tournament details, clubs, and players
      // For now using mock data - in real implementation would call APIs
      setTournament({
        id: '1',
        shortId: shortId,
        name: 'Premier Cricket League 2024',
        description:
          'The premier cricket tournament featuring the best local clubs and players.',
        status: 'auction',
        budgetPerClub: 10000,
        maxPlayersPerClub: 15,
        owner: {
          name: 'Tournament Owner',
          email: 'tournament@criclive.dev',
        },
        createdAt: new Date().toISOString(),
      })

      setClubs([
        {
          id: '1',
          name: 'Mumbai Tigers',
          owner: 'Club Owner 1',
          playerCount: 8,
          totalSpent: 4500,
          remainingBudget: 5500,
          playersWon: 8,
        },
        {
          id: '2',
          name: 'Delhi Warriors',
          owner: 'Club Owner 2',
          playerCount: 7,
          totalSpent: 3800,
          remainingBudget: 6200,
          playersWon: 7,
        },
      ])

      setPlayers([
        {
          id: '1',
          name: 'Rohit Sharma',
          age: 32,
          role: 'Batsman',
          club: { name: 'Mumbai Tigers' },
          stats: { matches: 150, runs: 8500, wickets: 5, average: 42.5 },
          status: 'approved',
        },
        {
          id: '2',
          name: 'Virat Kohli',
          age: 34,
          role: 'Batsman',
          club: { name: 'Delhi Warriors' },
          stats: { matches: 200, runs: 12000, wickets: 2, average: 52.1 },
          status: 'approved',
        },
        {
          id: '3',
          name: 'KL Rahul',
          age: 30,
          role: 'Wicket-Keeper',
          stats: { matches: 90, runs: 4200, wickets: 0, average: 41.2 },
          status: 'approved',
        },
      ])
    } catch (error) {
      console.error('Failed to fetch tournament data:', error)
    } finally {
      setLoading(false)
    }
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
          <p className="mb-6 text-text-secondary">
            The tournament you're looking for doesn't exist.
          </p>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const leaderboardEntries = clubs.map((club) => ({
    clubId: club.id,
    clubName: club.name,
    totalSpent: club.totalSpent,
    remainingBudget: club.remainingBudget,
    playersWon: club.playersWon,
  }))

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-brand hover:text-brand-hover">
              ← Back to tournaments
            </Link>
            <div className="flex items-center gap-4">
              {tournament.status === 'auction' && (
                <Link
                  href={`/t/${shortId}/auction`}
                  className="btn-primary flex items-center gap-2"
                >
                  <PlayIcon className="h-4 w-4" />
                  Watch Live Auction
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Tournament Header */}
        <div className="card mb-8">
          <div className="mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-3">
                <h1 className="text-3xl font-bold text-text-primary">
                  {tournament.name}
                </h1>
                {getStatusBadge(tournament.status)}
              </div>
              <p className="mb-4 text-text-secondary">
                {tournament.description}
              </p>
              <div className="flex items-center gap-6 text-sm text-text-secondary">
                <div className="flex items-center gap-1">
                  <CalendarIcon className="h-4 w-4" />
                  <span>
                    Created{' '}
                    {new Date(tournament.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <UserIcon className="h-4 w-4" />
                  <span>by {tournament.owner.name}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 lg:ml-8 lg:mt-0">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="rounded-lg bg-background-surface p-4">
                  <div className="text-2xl font-bold text-text-primary">
                    {clubs.length}
                  </div>
                  <div className="text-sm text-text-secondary">Clubs</div>
                </div>
                <div className="rounded-lg bg-background-surface p-4">
                  <div className="text-2xl font-bold text-text-primary">
                    {players.length}
                  </div>
                  <div className="text-sm text-text-secondary">Players</div>
                </div>
                <div className="rounded-lg bg-background-surface p-4">
                  <div className="text-lg font-bold text-text-primary">
                    {formatCurrency(tournament.budgetPerClub)}
                  </div>
                  <div className="text-sm text-text-secondary">Budget/Club</div>
                </div>
                <div className="rounded-lg bg-background-surface p-4">
                  <div className="text-lg font-bold text-text-primary">
                    {tournament.maxPlayersPerClub}
                  </div>
                  <div className="text-sm text-text-secondary">Max Players</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 border-b border-border">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'clubs', label: 'Clubs' },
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
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div>
                <h3 className="mb-4 text-xl font-semibold text-text-primary">
                  Tournament Stats
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">
                      Total Pool Budget
                    </span>
                    <span className="font-semibold text-text-primary">
                      {formatCurrency(tournament.budgetPerClub * clubs.length)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Total Spent</span>
                    <span className="font-semibold text-text-primary">
                      {formatCurrency(
                        clubs.reduce((sum, club) => sum + club.totalSpent, 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Players Sold</span>
                    <span className="font-semibold text-text-primary">
                      {clubs.reduce((sum, club) => sum + club.playersWon, 0)}
                    </span>
                  </div>
                </div>
              </div>

              <Leaderboard
                entries={leaderboardEntries}
                maxBudget={tournament.budgetPerClub}
                title="Club Standings"
              />
            </div>
          )}

          {activeTab === 'clubs' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {clubs.map((club) => (
                <div key={club.id} className="card">
                  <h4 className="mb-2 font-semibold text-text-primary">
                    {club.name}
                  </h4>
                  <p className="mb-4 text-sm text-text-secondary">
                    Owner: {club.owner}
                  </p>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Players</span>
                      <span className="text-text-primary">
                        {club.playerCount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Spent</span>
                      <span className="text-text-primary">
                        {formatCurrency(club.totalSpent)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Remaining</span>
                      <span className="font-semibold text-brand">
                        {formatCurrency(club.remainingBudget)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 h-2 w-full rounded-full bg-background-surface">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-brand to-brand-hover"
                      style={{
                        width: `${(club.totalSpent / tournament.budgetPerClub) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'players' && (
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

                  {player.club && (
                    <p className="mb-3 text-sm text-brand">
                      Club: {player.club.name}
                    </p>
                  )}

                  {player.stats && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-text-secondary">Matches:</span>
                        <span className="ml-1 text-text-primary">
                          {player.stats.matches}
                        </span>
                      </div>
                      <div>
                        <span className="text-text-secondary">Runs:</span>
                        <span className="ml-1 text-text-primary">
                          {player.stats.runs}
                        </span>
                      </div>
                      <div>
                        <span className="text-text-secondary">Wickets:</span>
                        <span className="ml-1 text-text-primary">
                          {player.stats.wickets}
                        </span>
                      </div>
                      <div>
                        <span className="text-text-secondary">Average:</span>
                        <span className="ml-1 text-text-primary">
                          {player.stats.average}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'auction' && (
            <div className="py-12 text-center">
              {tournament.status === 'auction' ? (
                <div>
                  <PlayIcon className="mx-auto mb-4 h-16 w-16 text-brand" />
                  <h3 className="mb-4 text-2xl font-bold text-text-primary">
                    Live Auction in Progress!
                  </h3>
                  <p className="mb-6 text-text-secondary">
                    Join the excitement and watch the live bidding for players.
                  </p>
                  <Link
                    href={`/t/${shortId}/auction`}
                    className="btn-primary px-8 py-3 text-lg"
                  >
                    Join Live Auction
                  </Link>
                </div>
              ) : tournament.status === 'open_registration' ? (
                <div>
                  <ClockIcon className="mx-auto mb-4 h-16 w-16 text-warning" />
                  <h3 className="mb-4 text-2xl font-bold text-text-primary">
                    Auction Coming Soon
                  </h3>
                  <p className="text-text-secondary">
                    The auction will begin once registration closes and all
                    players are approved.
                  </p>
                </div>
              ) : (
                <div>
                  <TrophyIcon className="mx-auto mb-4 h-16 w-16 text-text-secondary" />
                  <h3 className="mb-4 text-2xl font-bold text-text-primary">
                    Auction Completed
                  </h3>
                  <p className="text-text-secondary">
                    Check the final results in the clubs and players tabs.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
