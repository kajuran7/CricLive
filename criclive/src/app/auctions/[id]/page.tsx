import Link from 'next/link'
import { auth } from '@/lib/auth'
import Button from '@/components/ui/Button'
import connectToDatabase from '@/lib/db/mongodb'
import Auction from '@/models/Auction'
import { notFound } from 'next/navigation'

export default async function AuctionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth()

  let auction: any = null
  try {
    await connectToDatabase()
    const resolvedParams = await params
    auction = await Auction.findById(resolvedParams.id)
      .populate('createdBy', 'name email')
      .populate('highestBidder', 'name')
      .populate('bids.bidder', 'name')
      .lean()
  } catch (error) {
    console.error('Error fetching auction:', error)
  }

  if (!auction) {
    notFound()
  }

  const timeRemaining =
    auction.status === 'live'
      ? new Date(auction.endTime).getTime() - new Date().getTime()
      : 0

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/auctions">
                <Button variant="outline" size="sm">
                  ← Back to Auctions
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {auction.title}
                </h1>
                <p className="text-gray-600">
                  Listed by {auction.createdBy?.name || 'Unknown'}
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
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
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Image */}
            <div className="mb-6 rounded-lg bg-white shadow-sm">
              <div className="aspect-w-16 aspect-h-9 rounded-t-lg bg-gray-200">
                <div className="flex h-64 items-center justify-center">
                  <span className="text-6xl">🏏</span>
                </div>
              </div>
              <div className="p-6">
                <h2 className="mb-3 text-xl font-semibold">Description</h2>
                <p className="leading-relaxed text-gray-700">
                  {auction.description}
                </p>
              </div>
            </div>

            {/* Bidding History */}
            <div className="rounded-lg bg-white shadow-sm">
              <div className="border-b p-6">
                <h2 className="text-xl font-semibold">Bidding History</h2>
              </div>
              <div className="p-6">
                {auction.bids && auction.bids.length > 0 ? (
                  <div className="space-y-3">
                    {auction.bids
                      .sort(
                        (a: any, b: any) =>
                          new Date(b.timestamp).getTime() -
                          new Date(a.timestamp).getTime()
                      )
                      .slice(0, 10)
                      .map((bid: any, index: number) => (
                        <div
                          key={index}
                          className="flex items-center justify-between border-b py-2 last:border-b-0"
                        >
                          <div>
                            <p className="font-medium">
                              {bid.bidder?.name || 'Anonymous'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {new Date(bid.timestamp).toLocaleString()}
                            </p>
                          </div>
                          <p className="text-lg font-semibold text-primary-600">
                            ${bid.amount}
                          </p>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-gray-500">
                    No bids yet. Be the first to bid!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 rounded-lg bg-white p-6 shadow-sm">
              <div className="mb-6 text-center">
                <p className="mb-2 text-sm text-gray-500">Current Bid</p>
                <p className="text-3xl font-bold text-primary-600">
                  ${auction.currentBid || auction.startingBid}
                </p>
                {auction.highestBidder && (
                  <p className="mt-1 text-sm text-gray-600">
                    Highest bidder: {auction.highestBidder.name}
                  </p>
                )}
              </div>

              {auction.status === 'live' && timeRemaining > 0 && (
                <div className="mb-6 rounded-lg bg-red-50 p-4">
                  <p className="text-center text-sm font-medium text-red-600">
                    Time Remaining:{' '}
                    {Math.floor(timeRemaining / (1000 * 60 * 60))}h{' '}
                    {Math.floor(
                      (timeRemaining % (1000 * 60 * 60)) / (1000 * 60)
                    )}
                    m
                  </p>
                </div>
              )}

              <div className="space-y-3">
                {session && auction.status === 'live' ? (
                  <>
                    <Button className="w-full" size="lg">
                      Place Bid
                    </Button>
                    <p className="text-center text-xs text-gray-500">
                      Minimum bid: $
                      {(auction.currentBid || auction.startingBid) + 1}
                    </p>
                  </>
                ) : !session ? (
                  <div className="text-center">
                    <p className="mb-3 text-sm text-gray-600">
                      Sign in to place a bid
                    </p>
                    <Link href="/register">
                      <Button className="w-full">Sign Up to Bid</Button>
                    </Link>
                  </div>
                ) : (
                  <Button className="w-full" disabled>
                    Auction{' '}
                    {auction.status === 'upcoming' ? 'Not Started' : 'Ended'}
                  </Button>
                )}
              </div>

              <div className="mt-6 border-t pt-6 text-sm text-gray-600">
                <div className="mb-2 flex justify-between">
                  <span>Starting Bid:</span>
                  <span>${auction.startingBid}</span>
                </div>
                <div className="mb-2 flex justify-between">
                  <span>Total Bids:</span>
                  <span>{auction.bids?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ends:</span>
                  <span>{new Date(auction.endTime).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
