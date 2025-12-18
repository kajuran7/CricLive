'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  CalendarIcon,
  TrophyIcon,
  UsersIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
} from 'lucide-react'

interface Tournament {
  _id: string
  name: string
  shortId: string
  startDate: string
  endDate: string
  status: string
  maxPlayers: number
  currentPlayers: number
}

interface Player {
  _id: string
  name: string
  role: string
  status: string
  tournament?: Tournament
}

export default function PlayerDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [player, setPlayer] = useState<Player | null>(null)
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return

    if (!session?.user) {
      router.push('/login')
      return
    }

    if (session.user.role !== 'player') {
      router.push('/')
      return
    }

    fetchPlayerData()
  }, [session, status, router])

  const fetchPlayerData = async () => {
    try {
      setLoading(true)

      // Fetch player profile
      const playerResponse = await fetch('/api/players/me')
      if (playerResponse.ok) {
        const playerData = await playerResponse.json()
        setPlayer(playerData)
      }

      // Fetch available tournaments
      const tournamentsResponse = await fetch(
        '/api/tournaments?status=open_registration'
      )
      if (tournamentsResponse.ok) {
        const tournamentsData = await tournamentsResponse.json()
        setTournaments(tournamentsData)
      }
    } catch (error) {
      console.error('Error fetching player data:', error)
      setError('Failed to load player data')
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterForTournament = async (tournamentId: string) => {
    try {
      const response = await fetch(
        `/api/tournaments/${tournamentId}/register`,
        {
          method: 'POST',
        }
      )

      if (response.ok) {
        // Refresh player data
        fetchPlayerData()
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to register for tournament')
      }
    } catch (error) {
      console.error('Registration error:', error)
      setError('Failed to register for tournament')
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
          <p className="text-text-secondary">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session?.user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-surface border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">
                Player Dashboard
              </h1>
              <p className="text-text-secondary">
                Welcome back, {session.user.name}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
                {session.user.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 rounded-lg border border-danger/20 bg-danger/10 p-4">
            <p className="text-danger">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Player Profile Card */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="mb-6 flex items-center space-x-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10">
                  <UsersIcon className="h-8 w-8 text-brand" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-text-primary">
                    {player?.name || 'Loading...'}
                  </h2>
                  <p className="text-text-secondary">{session.user.email}</p>
                </div>
              </div>

              {player && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Playing Role:</span>
                    <span className="font-medium capitalize text-text-primary">
                      {player.role}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Status:</span>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        player.status === 'approved'
                          ? 'bg-success/10 text-success'
                          : player.status === 'pending'
                            ? 'bg-warning/10 text-warning'
                            : 'bg-danger/10 text-danger'
                      }`}
                    >
                      {player.status}
                    </span>
                  </div>

                  {player.tournament && (
                    <div className="border-t border-border pt-4">
                      <h3 className="mb-2 font-medium text-text-primary">
                        Current Tournament
                      </h3>
                      <div className="bg-surface rounded-lg p-3">
                        <p className="font-medium text-text-primary">
                          {player.tournament.name}
                        </p>
                        <p className="text-sm text-text-secondary">
                          {player.tournament.shortId}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Quick Actions */}
            <div className="card">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  onClick={() => router.push('/register/player')}
                  className="hover:bg-surface rounded-lg border border-border p-4 text-left transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10">
                      <UsersIcon className="h-5 w-5 text-brand" />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">
                        Update Profile
                      </p>
                      <p className="text-sm text-text-secondary">
                        Edit your information
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => router.push('/tournaments')}
                  className="hover:bg-surface rounded-lg border border-border p-4 text-left transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10">
                      <TrophyIcon className="h-5 w-5 text-brand" />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">
                        Browse Tournaments
                      </p>
                      <p className="text-sm text-text-secondary">
                        Find tournaments to join
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Available Tournaments */}
            <div className="card">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">
                Available Tournaments
              </h2>

              {tournaments.length === 0 ? (
                <div className="py-8 text-center">
                  <TrophyIcon className="mx-auto mb-4 h-12 w-12 text-text-secondary" />
                  <p className="text-text-secondary">
                    No tournaments available for registration
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {tournaments.map((tournament) => (
                    <div
                      key={tournament._id}
                      className="rounded-lg border border-border p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-text-primary">
                            {tournament.name}
                          </h3>
                          <p className="text-sm text-text-secondary">
                            ID: {tournament.shortId}
                          </p>
                        </div>
                        <span className="bg-success/10 text-success rounded-full px-2 py-1 text-xs font-medium">
                          Open
                        </span>
                      </div>

                      <div className="mb-4 grid grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                          <CalendarIcon className="h-4 w-4 text-text-secondary" />
                          <span className="text-sm text-text-secondary">
                            {new Date(
                              tournament.startDate
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <UsersIcon className="h-4 w-4 text-text-secondary" />
                          <span className="text-sm text-text-secondary">
                            {tournament.currentPlayers}/{tournament.maxPlayers}{' '}
                            players
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          handleRegisterForTournament(tournament._id)
                        }
                        disabled={
                          tournament.currentPlayers >= tournament.maxPlayers
                        }
                        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {tournament.currentPlayers >= tournament.maxPlayers
                          ? 'Tournament Full'
                          : 'Register'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="card">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">
                Recent Activity
              </h2>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <CheckCircleIcon className="text-success h-5 w-5" />
                  <div>
                    <p className="text-sm text-text-primary">
                      Profile updated successfully
                    </p>
                    <p className="text-xs text-text-secondary">2 hours ago</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <ClockIcon className="h-5 w-5 text-warning" />
                  <div>
                    <p className="text-sm text-text-primary">
                      Registration pending approval
                    </p>
                    <p className="text-xs text-text-secondary">1 day ago</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
