'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  PlusIcon,
  TrophyIcon,
  CalendarIcon,
  UsersIcon,
  SettingsIcon,
} from 'lucide-react'

interface Tournament {
  id: string
  shortId: string
  name: string
  description?: string
  status: 'draft' | 'open_registration' | 'auction' | 'closed'
  budgetPerClub: number
  maxPlayersPerClub: number
  createdAt: string
  clubCount: number
  playerCount: number
}

export default function OwnerDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchTournaments()
    }
  }, [session])

  const fetchTournaments = async () => {
    try {
      const response = await fetch('/api/tournaments')
      if (response.ok) {
        const data = await response.json()
        setTournaments(data.tournaments || [])
      }
    } catch (error) {
      console.error('Failed to fetch tournaments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTournament = async (formData: FormData) => {
    setCreateLoading(true)
    try {
      const response = await fetch('/api/tournaments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.get('name'),
          description: formData.get('description'),
          budgetPerClub: parseInt(formData.get('budgetPerClub') as string),
          maxPlayersPerClub: parseInt(
            formData.get('maxPlayersPerClub') as string
          ),
        }),
      })

      if (response.ok) {
        const newTournament = await response.json()
        setTournaments([newTournament, ...tournaments])
        setShowCreateForm(false)
        router.push(`/owner/t/${newTournament.shortId}`)
      } else {
        console.error('Failed to create tournament')
      }
    } catch (error) {
      console.error('Error creating tournament:', error)
    } finally {
      setCreateLoading(false)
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
        className={`rounded-full border px-3 py-1 text-xs font-medium ${config.color}`}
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
                Tournament Owner Dashboard
              </h1>
              <p className="mt-1 text-text-secondary">
                Welcome back, {session?.user?.name || 'Tournament Owner'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/" className="btn-secondary">
                View Public Page
              </Link>
              <button
                onClick={() => setShowCreateForm(true)}
                className="btn-primary flex items-center gap-2"
              >
                <PlusIcon className="h-4 w-4" />
                Create Tournament
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Create Tournament Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-lg bg-background-card p-6">
              <h3 className="mb-4 text-xl font-semibold text-text-primary">
                Create New Tournament
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleCreateTournament(new FormData(e.currentTarget))
                }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-text-secondary">
                      Tournament Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      className="input"
                      placeholder="e.g., Premier Cricket League 2024"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-text-secondary">
                      Description (Optional)
                    </label>
                    <textarea
                      name="description"
                      rows={3}
                      className="input"
                      placeholder="Brief description of the tournament..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-text-secondary">
                        Budget per Club (₹)
                      </label>
                      <input
                        type="number"
                        name="budgetPerClub"
                        required
                        min="1000"
                        max="100000"
                        defaultValue="10000"
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-text-secondary">
                        Max Players per Club
                      </label>
                      <input
                        type="number"
                        name="maxPlayersPerClub"
                        required
                        min="5"
                        max="25"
                        defaultValue="15"
                        className="input"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={createLoading}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {createLoading ? 'Creating...' : 'Create Tournament'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tournament Grid */}
        {tournaments.length === 0 ? (
          <div className="py-12 text-center">
            <TrophyIcon className="mx-auto mb-4 h-16 w-16 text-text-secondary" />
            <h3 className="mb-2 text-xl font-semibold text-text-primary">
              No tournaments yet
            </h3>
            <p className="mb-6 text-text-secondary">
              Create your first tournament to get started with organizing
              cricket auctions.
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary mx-auto flex items-center gap-2"
            >
              <PlusIcon className="h-4 w-4" />
              Create Your First Tournament
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-text-primary">
                Your Tournaments
              </h2>
              <p className="text-text-secondary">
                {tournaments.length} tournament
                {tournaments.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tournaments.map((tournament) => (
                <div
                  key={tournament.id}
                  className="card group transition-colors hover:border-border-hover"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-text-primary transition-colors group-hover:text-brand">
                        {tournament.name}
                      </h3>
                      <p className="mt-1 text-sm text-text-secondary">
                        {tournament.shortId}
                      </p>
                    </div>
                    {getStatusBadge(tournament.status)}
                  </div>

                  {tournament.description && (
                    <p className="mb-4 line-clamp-2 text-sm text-text-secondary">
                      {tournament.description}
                    </p>
                  )}

                  <div className="mb-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-text-secondary">
                        <UsersIcon className="h-4 w-4" />
                        <span>{tournament.clubCount} clubs</span>
                      </div>
                      <div className="flex items-center gap-1 text-text-secondary">
                        <CalendarIcon className="h-4 w-4" />
                        <span>{tournament.playerCount} players</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-text-secondary">
                          Budget per club
                        </div>
                        <div className="font-semibold text-text-primary">
                          {formatCurrency(tournament.budgetPerClub)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-text-secondary">
                          Created
                        </div>
                        <div className="text-sm text-text-primary">
                          {new Date(tournament.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/owner/t/${tournament.shortId}`}
                      className="btn-primary flex flex-1 items-center justify-center gap-2 text-center"
                    >
                      <SettingsIcon className="h-4 w-4" />
                      Manage
                    </Link>
                    <Link
                      href={`/t/${tournament.shortId}`}
                      className="btn-secondary px-3"
                      title="View Public Page"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="card text-center">
            <TrophyIcon className="mx-auto mb-3 h-8 w-8 text-brand" />
            <h4 className="mb-2 font-semibold text-text-primary">
              Tournament Management
            </h4>
            <p className="mb-4 text-sm text-text-secondary">
              Create and manage cricket tournaments with ease
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-secondary w-full"
            >
              Create Tournament
            </button>
          </div>

          <div className="card text-center">
            <UsersIcon className="mx-auto mb-3 h-8 w-8 text-brand" />
            <h4 className="mb-2 font-semibold text-text-primary">
              QR Registration
            </h4>
            <p className="mb-4 text-sm text-text-secondary">
              Generate QR codes for seamless club registration
            </p>
            <Link href="/owner" className="btn-secondary w-full">
              Learn More
            </Link>
          </div>

          <div className="card text-center">
            <CalendarIcon className="mx-auto mb-3 h-8 w-8 text-brand" />
            <h4 className="mb-2 font-semibold text-text-primary">
              Live Auctions
            </h4>
            <p className="mb-4 text-sm text-text-secondary">
              Host real-time player auctions with live bidding
            </p>
            <Link href="/owner" className="btn-secondary w-full">
              View Guide
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
