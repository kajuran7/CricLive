import Link from 'next/link'
import { auth } from '@/lib/auth'
import Button from '@/components/ui/Button'
import connectToDatabase from '@/lib/db/mongodb'
import Auction from '@/models/Auction'

export default async function AuctionsPage() {
  const session = await auth()

  let auctions: any[] = []
  try {
    await connectToDatabase()
    auctions = await Auction.find()
      .populate('createdBy', 'name')
      .populate('highestBidder', 'name')
      .sort({ createdAt: -1 })
      .lean()
  } catch (error) {
    console.error('Error fetching auctions:', error)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Live Auctions
              </h1>
              <p className="mt-1 text-gray-600">
                Bid on exclusive cricket items and support the club
              </p>
            </div>
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Auctions Grid */}
      <div className="container mx-auto px-4 py-8">
        {auctions.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
              <span className="text-2xl">🏏</span>
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              No auctions available
            </h3>
            <p className="mb-6 text-gray-600">
              Check back later for exciting cricket auctions!
            </p>
            {session && <Button>Create Auction</Button>}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {auctions.map((auction: any) => (
              <div
                key={auction._id.toString()}
                className="overflow-hidden rounded-lg bg-white shadow-sm"
              >
                <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                  <div className="flex h-48 items-center justify-center">
                    <span className="text-4xl">🏏</span>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        auction.status === 'live'
                          ? 'bg-green-100 text-green-800'
                          : auction.status === 'upcoming'
                            ? 'bg-blue-100 text-blue-800'
                            : auction.status === 'completed'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {auction.status.toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-500">
                      {auction.bids?.length || 0} bids
                    </span>
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">
                    {auction.title}
                  </h3>
                  <p className="mb-4 line-clamp-2 text-sm text-gray-600">
                    {auction.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Current Bid</p>
                      <p className="text-xl font-bold text-primary-600">
                        ${auction.currentBid || auction.startingBid}
                      </p>
                    </div>
                    <Link href={`/auctions/${auction._id}`}>
                      <Button size="sm">
                        {auction.status === 'live' ? 'Bid Now' : 'View Details'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
