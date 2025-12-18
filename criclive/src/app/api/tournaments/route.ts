import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Tournament from '@/models/Tournament'
import User from '@/models/User'
import { nanoid } from 'nanoid'
import { z } from 'zod'

const createTournamentSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  budgetPerClub: z.number().min(100).max(100000),
  maxPlayersPerClub: z.number().min(5).max(25),
  auctionSettings: z
    .object({
      baseBid: z.number().min(1).default(10),
      incrementAmount: z.number().min(1).default(10),
      timeLimitPerBid: z.number().min(5).max(300).default(20),
    })
    .optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()

    // Check if user has tournament_owner role
    const user = await User.findOne({ email: session.user.email })
    if (!user || user.role !== 'tournament_owner') {
      return NextResponse.json(
        { error: 'Forbidden - Tournament owner role required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = createTournamentSchema.parse(body)

    // Generate unique shortId
    let shortId: string
    let isUnique = false
    let attempts = 0

    while (!isUnique && attempts < 10) {
      shortId = nanoid(8)
      const existing = await Tournament.findOne({ shortId })
      if (!existing) {
        isUnique = true
      }
      attempts++
    }

    if (!isUnique) {
      return NextResponse.json(
        { error: 'Failed to generate unique tournament ID' },
        { status: 500 }
      )
    }

    const tournament = new Tournament({
      ...validatedData,
      shortId: shortId!,
      owner: user._id,
      auctionSettings: validatedData.auctionSettings || {
        baseBid: 10,
        incrementAmount: 10,
        timeLimitPerBid: 20,
      },
    })

    await tournament.save()

    // Add tournament to user's tournaments array
    user.tournaments.push(tournament._id)
    await user.save()

    const response = {
      id: tournament._id,
      shortId: tournament.shortId,
      name: tournament.name,
      status: tournament.status,
      budgetPerClub: tournament.budgetPerClub,
      maxPlayersPerClub: tournament.maxPlayersPerClub,
      createdAt: tournament.createdAt,
      qrUrls: {
        registration: `${process.env.NEXTAUTH_URL}/api/tournaments/${tournament._id}/qr?type=registration`,
        auction: `${process.env.NEXTAUTH_URL}/api/tournaments/${tournament._id}/qr?type=auction`,
      },
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    console.error('Tournament creation error:', error)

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

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')

    const skip = (page - 1) * limit

    const query: any = {}
    if (
      status &&
      ['draft', 'open_registration', 'auction', 'closed'].includes(status)
    ) {
      query.status = status
    }

    const tournaments = await Tournament.find(query)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    const total = await Tournament.countDocuments(query)

    const response = {
      tournaments: tournaments.map((t) => ({
        id: t._id,
        shortId: t.shortId,
        name: t.name,
        description: t.description,
        status: t.status,
        budgetPerClub: t.budgetPerClub,
        maxPlayersPerClub: t.maxPlayersPerClub,
        owner: t.owner,
        createdAt: t.createdAt,
        clubCount: t.clubs?.length || 0,
        playerCount: t.players?.length || 0,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Tournament listing error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
