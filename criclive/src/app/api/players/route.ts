import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import connectToDatabase from '@/lib/db/mongodb'
import Player from '@/models/Player'

export async function GET() {
  try {
    await connectToDatabase()

    const players = await Player.find({ isActive: true })
      .select('-password')
      .sort({ createdAt: -1 })

    return NextResponse.json(players)
  } catch (error) {
    console.error('Error fetching players:', error)
    return NextResponse.json(
      { error: 'Failed to fetch players' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()

    const body = await request.json()
    const { password, ...playerData } = body

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create player
    const player = await Player.create({
      ...playerData,
      password: hashedPassword,
      email: playerData.email.toLowerCase(),
    })

    // Return player without password
    const { password: _, ...playerResponse } = player.toObject()

    return NextResponse.json(playerResponse, { status: 201 })
  } catch (error: any) {
    console.error('Error creating player:', error)

    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create player' },
      { status: 500 }
    )
  }
}
