import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Tournament from '@/models/Tournament'
import User from '@/models/User'
import AuctionLot from '@/models/AuctionLot'
import Player from '@/models/Player'
import { z } from 'zod'

const updateStatusSchema = z.object({
  status: z.enum(['draft', 'open_registration', 'auction', 'closed']),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()

    const resolvedParams = await params
    const tournament = await Tournament.findById(resolvedParams.id).populate(
      'owner'
    )
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      )
    }

    // Check if user is the tournament owner
    const user = await User.findOne({ email: session.user.email })
    if (
      !user ||
      (tournament.owner as any)._id.toString() !== (user as any)._id.toString()
    ) {
      return NextResponse.json(
        { error: 'Forbidden - Only tournament owner can update status' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { status } = updateStatusSchema.parse(body)

    // Validate status transitions
    const currentStatus = tournament.status
    const validTransitions: Record<string, string[]> = {
      draft: ['open_registration'],
      open_registration: ['auction', 'closed'],
      auction: ['closed'],
      closed: [], // Terminal state
    }

    if (!validTransitions[currentStatus]?.includes(status)) {
      return NextResponse.json(
        {
          error: `Invalid status transition from ${currentStatus} to ${status}`,
        },
        { status: 400 }
      )
    }

    // Special logic for moving to auction status
    if (status === 'auction') {
      // Check if tournament has approved players
      const approvedPlayers = await Player.countDocuments({
        tournament: tournament._id,
        status: 'approved',
      })

      if (approvedPlayers === 0) {
        return NextResponse.json(
          {
            error: 'Cannot start auction without approved players',
          },
          { status: 400 }
        )
      }

      // Create auction lots for all approved players
      const players = await Player.find({
        tournament: tournament._id,
        status: 'approved',
      })

      const auctionLots = players.map((player) => ({
        tournament: tournament._id,
        player: player._id,
        status: 'queued',
        currentPrice: 0,
        basePrice: tournament.auctionSettings.baseBid,
        timeLimit: tournament.auctionSettings.timeLimitPerBid,
      }))

      await AuctionLot.insertMany(auctionLots)
    }

    tournament.status = status
    await tournament.save()

    return NextResponse.json({
      id: tournament._id,
      shortId: tournament.shortId,
      status: tournament.status,
      updatedAt: tournament.updatedAt,
    })
  } catch (error) {
    console.error('Tournament status update error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: error.errors,
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
