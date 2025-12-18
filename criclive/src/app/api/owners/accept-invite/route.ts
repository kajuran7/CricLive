import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Tournament from '@/models/Tournament'
import User from '@/models/User'
import Club from '@/models/Club'
import InviteToken from '@/models/InviteToken'
import { qrGenerator } from '@/lib/qr/generator'
import { z } from 'zod'

const acceptInviteSchema = z.object({
  token: z.string(),
  clubName: z.string().min(1).max(100).optional(), // Only for registration type
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()

    const body = await request.json()
    const { token, clubName } = acceptInviteSchema.parse(body)

    // Verify the token
    const tokenPayload = qrGenerator.verifyToken(token)
    if (!tokenPayload) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 400 }
      )
    }

    // Check if token exists in database and is active
    const inviteToken = await InviteToken.findOne({
      token,
      isActive: true,
      expiresAt: { $gt: new Date() },
    })

    if (!inviteToken) {
      return NextResponse.json(
        { error: 'Token not found or expired' },
        { status: 400 }
      )
    }

    if (inviteToken.usedAt) {
      return NextResponse.json({ error: 'Token already used' }, { status: 400 })
    }

    // Get tournament
    const tournament = await Tournament.findById(tokenPayload.tournamentId)
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      )
    }

    // Get or create user
    let user = await User.findOne({ email: session.user.email })
    if (!user) {
      user = new User({
        email: session.user.email,
        name: session.user.name || 'Unknown',
        role: 'club_owner',
      })
      await user.save()
    } else if (user.role === 'viewer') {
      // Upgrade viewer to club_owner
      user.role = 'club_owner'
      await user.save()
    }

    // Handle different invite types
    if (tokenPayload.type === 'registration') {
      if (!clubName) {
        return NextResponse.json(
          { error: 'Club name required for registration' },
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

      // Create new club
      const club = new Club({
        name: clubName,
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

      // Mark token as used
      inviteToken.usedAt = new Date()
      inviteToken.usedBy = user._id as any
      await inviteToken.save()

      return NextResponse.json({
        success: true,
        type: 'registration',
        club: {
          id: club._id,
          name: club.name,
          budget: club.currentBudget,
        },
        tournament: {
          id: tournament._id,
          shortId: tournament.shortId,
          name: tournament.name,
        },
      })
    } else if (tokenPayload.type === 'auction') {
      // For auction access, user must already have a club in this tournament
      const club = await Club.findOne({
        tournament: tournament._id,
        owner: user._id,
      })

      if (!club) {
        return NextResponse.json(
          {
            error: 'You must register a club first before joining the auction',
          },
          { status: 400 }
        )
      }

      // Check tournament status
      if (tournament.status !== 'auction') {
        return NextResponse.json(
          { error: 'Auction is not currently active' },
          { status: 400 }
        )
      }

      // Mark token as used
      inviteToken.usedAt = new Date()
      inviteToken.usedBy = user._id as any
      await inviteToken.save()

      return NextResponse.json({
        success: true,
        type: 'auction',
        club: {
          id: club._id,
          name: club.name,
          budget: club.currentBudget,
          spent: club.totalSpent,
        },
        tournament: {
          id: tournament._id,
          shortId: tournament.shortId,
          name: tournament.name,
        },
        auctionUrl: `/t/${tournament.shortId}/auction`,
      })
    }

    return NextResponse.json({ error: 'Invalid token type' }, { status: 400 })
  } catch (error) {
    console.error('Accept invite error:', error)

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
