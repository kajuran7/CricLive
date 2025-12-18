import Link from 'next/link'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Button from '@/components/ui/Button'
import connectToDatabase from '@/lib/db/mongodb'
import Player from '@/models/Player'
import Auction from '@/models/Auction'

export default async function AdminPage() {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  let stats = {
    totalPlayers: 0,
    totalAuctions: 0,
    liveAuctions: 0,
    totalBids: 0,
  }

  try {
    await connectToDatabase()

    const [players, auctions] = await Promise.all([
      Player.countDocuments({ isActive: true }),
      Auction.find().lean(),
    ])

    stats = {
      totalPlayers: players,
      totalAuctions: auctions.length,
      liveAuctions: auctions.filter((a: any) => a.status === 'live').length,
      totalBids: auctions.reduce(
        (total: number, auction: any) => total + (auction.bids?.length || 0),
        0
      ),
    }
  } catch (error) {
    console.error('Error fetching admin stats:', error)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
              <p className="mt-1 text-gray-600">
                Welcome back, {session.user?.name || 'Admin'}
              </p>
            </div>
            <div className="flex space-x-3">
              <Link href="/">
                <Button variant="outline">Back to Home</Button>
              </Link>
              <Link href="/auctions">
                <Button>View Auctions</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-blue-100 p-2">
                <span className="text-2xl">👥</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Players
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalPlayers}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-green-100 p-2">
                <span className="text-2xl">🏏</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Auctions
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalAuctions}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-red-100 p-2">
                <span className="text-2xl">🔴</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Live Auctions
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.liveAuctions}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="flex items-center">
              <div className="rounded-lg bg-yellow-100 p-2">
                <span className="text-2xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Bids</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalBids}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">Quick Actions</h2>
            <div className="space-y-3">
              <Link href="/players" className="block">
                <Button variant="outline" className="w-full justify-start">
                  👥 Manage Players
                </Button>
              </Link>
              <Link href="/auctions" className="block">
                <Button variant="outline" className="w-full justify-start">
                  🏏 Manage Auctions
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full justify-start"
                disabled
              >
                📊 View Reports (Coming Soon)
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                disabled
              >
                ⚙️ Settings (Coming Soon)
              </Button>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">System Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Database</span>
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  ✅ Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Authentication</span>
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  ✅ Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Real-time Updates</span>
                <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                  🔧 Setup Required
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Payment Processing
                </span>
                <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                  🔧 Setup Required
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
