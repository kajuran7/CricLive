import Link from 'next/link'
import { auth } from '@/lib/auth'
import Button from '@/components/ui/Button'
import connectToDatabase from '@/lib/db/mongodb'
import Player from '@/models/Player'

export default async function PlayersPage() {
  const session = await auth()

  let players: any[] = []
  try {
    await connectToDatabase()
    players = await Player.find({ isActive: true })
      .select('name email phone skillLevel createdAt')
      .sort({ createdAt: -1 })
      .lean()
  } catch (error) {
    console.error('Error fetching players:', error)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Players</h1>
              <p className="mt-1 text-gray-600">
                {session
                  ? `Welcome back, ${session.user?.name || 'Player'}!`
                  : 'View registered players and join the community'}
              </p>
            </div>
            <div className="flex space-x-3">
              <Link href="/">
                <Button variant="outline">Back to Home</Button>
              </Link>
              {!session && (
                <Link href="/register">
                  <Button>Join Now</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Player Stats */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-primary-100 p-2">
                <span className="text-2xl">👥</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Players
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {players.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-green-100 p-2">
                <span className="text-2xl">🥇</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Advanced</p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    players.filter((p: any) => p.skillLevel === 'advanced')
                      .length
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-yellow-100 p-2">
                <span className="text-2xl">🥈</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Intermediate
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    players.filter((p: any) => p.skillLevel === 'intermediate')
                      .length
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-blue-100 p-2">
                <span className="text-2xl">🥉</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Beginner</p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    players.filter((p: any) => p.skillLevel === 'beginner')
                      .length
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Players List */}
        <div className="rounded-lg bg-white shadow-sm">
          <div className="border-b p-6">
            <h2 className="text-xl font-semibold">Registered Players</h2>
          </div>
          <div className="p-6">
            {players.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
                  <span className="text-2xl">🏏</span>
                </div>
                <h3 className="mb-2 text-lg font-medium text-gray-900">
                  No players registered yet
                </h3>
                <p className="mb-6 text-gray-600">
                  Be the first to join our cricket community!
                </p>
                <Link href="/register">
                  <Button>Register Now</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {players.map((player: any) => (
                  <div
                    key={player._id.toString()}
                    className="rounded-lg border border-gray-200 p-4"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100">
                        <span className="text-lg font-semibold text-primary-600">
                          {player.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900">
                          {player.name}
                        </h3>
                        <p className="text-sm text-gray-600">{player.email}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          player.skillLevel === 'advanced'
                            ? 'bg-green-100 text-green-800'
                            : player.skillLevel === 'intermediate'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {player.skillLevel.charAt(0).toUpperCase() +
                          player.skillLevel.slice(1)}
                      </span>
                      <span className="text-sm text-gray-500">
                        Joined {new Date(player.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
