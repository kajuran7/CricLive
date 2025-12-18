import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/db/mongodb'
import User from '@/models/User'
import Player from '@/models/Player'
import Tournament from '@/models/Tournament'
import InviteToken from '@/models/InviteToken'
import { EmailService } from '@/lib/services/email'
import { 
  playerRegistrationSchema, 
  hashPassword, 
  checkRateLimit,
  isValidObjectId 
} from '@/lib/utils/security'

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()

    const body = await request.json()
    const validatedData = playerRegistrationSchema.parse(body)

    // Check if user already exists
    const existingUser = await User.findOne({
      email: validatedData.email.toLowerCase(),
    })
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password)

    // Create user account
    const user = new User({
      name: validatedData.name,
      email: validatedData.email.toLowerCase(),
      password: hashedPassword,
      role: 'player',
      phone: validatedData.phone,
    })

    await user.save()

    // Create player profile
    const player = new Player({
      user: user._id,
      name: validatedData.name,
      email: validatedData.email.toLowerCase(),
      phone: validatedData.phone,
      age: validatedData.age,
      role: validatedData.role,
      experience: validatedData.experience,
      medicalConditions: validatedData.medicalConditions || '',
      emergencyContact: validatedData.emergencyContact,
      status: 'pending', // Will be approved by tournament owner
    })

    await player.save()

    // If tournament ID and inviteToken provided, validate and associate
    if (validatedData.tournamentId && validatedData.inviteToken) {
      try {
        // Validate invite token
        const inviteToken = await InviteToken.findOne({
          token: validatedData.inviteToken,
          tournament: validatedData.tournamentId,
          type: 'registration',
          isActive: true,
          expiresAt: { $gt: new Date() },
        })

        if (inviteToken) {
          // Mark token as used
          inviteToken.usedBy = user._id as any
          inviteToken.usedAt = new Date()
          inviteToken.isActive = false
          await inviteToken.save()

          // Add player to tournament
          const tournament = await Tournament.findById(
            validatedData.tournamentId
          )
          if (tournament) {
            tournament.players.push(player._id)
            await tournament.save()

            // Update player with tournament
            player.tournament = tournament._id
            await player.save()
          }
        }
      } catch (error) {
        console.error('Error processing tournament invitation:', error)
        // Continue with registration even if tournament association fails
      }
    }

    // Send confirmation email
    try {
      const tournament = validatedData.tournamentId 
        ? await Tournament.findById(validatedData.tournamentId)
        : null

      await EmailService.sendRegistrationConfirmation(validatedData.email, {
        playerName: validatedData.name,
        tournamentName: tournament?.name || 'CricLive Tournament',
        registrationDate: new Date().toLocaleDateString(),
        paymentAmount: 0, // Will be updated when payment is integrated
      })
    } catch (error) {
      console.error('Failed to send confirmation email:', error)
      // Don't fail registration if email fails
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Player registration successful',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        player: {
          id: player._id,
          name: player.name,
          role: player.role,
          status: player.status,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Player registration error:', error)

    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: error.message,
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
