import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { PaymentService } from '@/lib/services/payment'
import { EmailService } from '@/lib/services/email'
import connectToDatabase from '@/lib/db/mongodb'
import User from '@/models/User'
import Tournament from '@/models/Tournament'
import Player from '@/models/Player'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { paymentIntentId } = body

    if (!paymentIntentId) {
      return NextResponse.json(
        { error: 'Payment intent ID is required' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    // Get payment details
    const paymentDetails = await PaymentService.getPaymentDetails(paymentIntentId)
    
    if (paymentDetails.status !== 'succeeded') {
      return NextResponse.json(
        { error: 'Payment not successful' },
        { status: 400 }
      )
    }

    const { metadata } = paymentDetails
    const user = await User.findById(session.user.id)

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Handle different payment types
    if (metadata.type === 'registration') {
      const tournament = await Tournament.findById(metadata.tournamentId)
      if (!tournament) {
        return NextResponse.json(
          { error: 'Tournament not found' },
          { status: 404 }
        )
      }

      // Update player status to approved
      const player = await Player.findOne({ user: user._id, tournament: tournament._id })
      if (player) {
        player.status = 'approved'
        await player.save()
      }

      // Send confirmation email
      await EmailService.sendPaymentConfirmation(user.email, {
        playerName: user.name,
        amount: paymentDetails.amount,
        tournamentName: tournament.name,
        transactionId: paymentIntentId,
        paymentDate: new Date().toLocaleDateString(),
      })

    } else if (metadata.type === 'auction') {
      // Handle auction payment confirmation
      // This would typically update auction lot status and notify winner
      console.log('Auction payment confirmed:', paymentDetails)
    }

    return NextResponse.json({
      success: true,
      message: 'Payment confirmed successfully',
      paymentDetails,
    })
  } catch (error) {
    console.error('Payment confirmation error:', error)
    return NextResponse.json(
      { error: 'Failed to confirm payment' },
      { status: 500 }
    )
  }
}
