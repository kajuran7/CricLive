import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Auction from '@/models/Auction'

export async function GET() {
  try {
    await connectToDatabase()

    const auctions = await Auction.find()
      .populate('createdBy', 'name email')
      .populate('highestBidder', 'name')
      .sort({ createdAt: -1 })

    return NextResponse.json(auctions)
  } catch (error) {
    console.error('Error fetching auctions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch auctions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()

    const body = await request.json()

    const auction = await Auction.create({
      ...body,
      createdBy: session.user.id,
    })

    const populatedAuction = await Auction.findById(auction._id).populate(
      'createdBy',
      'name email'
    )

    return NextResponse.json(populatedAuction, { status: 201 })
  } catch (error) {
    console.error('Error creating auction:', error)
    return NextResponse.json(
      { error: 'Failed to create auction' },
      { status: 500 }
    )
  }
}
