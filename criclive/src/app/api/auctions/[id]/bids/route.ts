import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Auction from '@/models/Auction'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { amount } = await request.json()

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid bid amount' }, { status: 400 })
    }

    await connectToDatabase()

    const resolvedParams = await params
    const auction = await Auction.findById(resolvedParams.id)

    if (!auction) {
      return NextResponse.json({ error: 'Auction not found' }, { status: 404 })
    }

    if (auction.status !== 'live') {
      return NextResponse.json(
        { error: 'Auction is not live' },
        { status: 400 }
      )
    }

    if (amount <= auction.currentBid) {
      return NextResponse.json(
        { error: 'Bid must be higher than current bid' },
        { status: 400 }
      )
    }

    // Add bid
    auction.bids.push({
      bidder: session.user.id,
      amount,
      timestamp: new Date(),
    })

    auction.currentBid = amount
    auction.highestBidder = session.user.id

    await auction.save()

    // In a real implementation, you would emit this via Socket.IO
    // io.emit('bidUpdate', { auctionId: auction._id, bid: { amount, bidder: session.user.id } })

    return NextResponse.json({
      success: true,
      currentBid: auction.currentBid,
      highestBidder: auction.highestBidder,
    })
  } catch (error) {
    console.error('Error placing bid:', error)
    return NextResponse.json({ error: 'Failed to place bid' }, { status: 500 })
  }
}
