import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Tournament from '@/models/Tournament'
import User from '@/models/User'
import Club from '@/models/Club'
import { z } from 'zod'

const createClubSchema = z.object({
  name: z.string().min(1).max(100),
  tournamentId: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()

    const user = await User.findOne({ email: session.user.email })
    if (!user || user.role !== 'club_owner') {
      return NextResponse.json(
        { error: 'Forbidden - Club owner role required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, tournamentId } = createClubSchema.parse(body)

    const tournament = await Tournament.findById(tournamentId)
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      )
    }

    if (tournament.status !== 'open_registration') {
      return NextResponse.json(
        { error: 'Tournament registration is not open' },
        { status: 400 }
      )
    }

    // Check if user already has a club in this tournament
    const existingClub = await Club.findOne({
      tournament: tournament._id,
      owner: user._id,
    })

    if (existingClub) {
      return NextResponse.json(
        { error: 'You already have a club in this tournament' },
        { status: 400 }
      )
    }

    // Check if club name is unique in this tournament
    const duplicateName = await Club.findOne({
      tournament: tournament._id,
      name: { $regex: new RegExp(`^${name}$`, 'i') },
    })

    if (duplicateName) {
      return NextResponse.json(
        { error: 'Club name already exists in this tournament' },
        { status: 400 }
      )
    }

    // Create new club
    const club = new Club({
      name,
      owner: user._id,
      tournament: tournament._id,
      currentBudget: tournament.budgetPerClub,
      totalSpent: 0,
    })

    await club.save()

    // Add club to tournament
    tournament.clubs.push(club._id)
    await tournament.save()

    // Add club to user
    if (!user.clubs.includes(club._id as any)) {
      user.clubs.push(club._id as any)
    }
    if (!user.tournaments.includes(tournament._id)) {
      user.tournaments.push(tournament._id)
    }
    await user.save()

    return NextResponse.json(
      {
        id: club._id,
        name: club.name,
        budget: club.currentBudget,
        tournament: {
          id: tournament._id,
          shortId: tournament.shortId,
          name: tournament.name,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Club creation error:', error)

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
