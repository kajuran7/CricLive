import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Player from '@/models/Player'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()

    const player = await Player.findOne({
      email: session.user.email,
    }).populate('tournament', 'name shortId status')

    if (!player) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 })
    }

    return NextResponse.json({
      _id: player._id,
      name: player.name,
      email: player.email,
      phone: player.phone,
      age: player.age,
      role: player.role,
      experience: player.experience,
      status: player.status,
      tournament: player.tournament,
      createdAt: player.createdAt,
    })
  } catch (error) {
    console.error('Error fetching player data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
