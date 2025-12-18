import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/db/mongodb'
import Auction from '@/models/Auction'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase()

    const resolvedParams = await params
    const auction = await Auction.findById(resolvedParams.id)
      .populate('highestBidder', 'name')
      .populate('bids.bidder', 'name')

    if (!auction) {
      return NextResponse.json({ error: 'Auction not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: auction._id,
      title: auction.title,
      currentBid: auction.currentBid,
      highestBidder: auction.highestBidder,
      status: auction.status,
      endTime: auction.endTime,
      bidsCount: auction.bids.length,
      recentBids: auction.bids.slice(-5).reverse(),
    })
  } catch (error) {
    console.error('Error fetching auction status:', error)
    return NextResponse.json(
      { error: 'Failed to fetch auction status' },
      { status: 500 }
    )
  }
}
