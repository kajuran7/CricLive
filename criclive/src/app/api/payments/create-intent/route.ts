import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { PaymentService } from '@/lib/services/payment'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { amount, type, tournamentId, auctionId, lotId, currency = 'inr' } = body

    if (!amount || !type) {
      return NextResponse.json(
        { error: 'Amount and type are required' },
        { status: 400 }
      )
    }

    let paymentIntent

    if (type === 'registration') {
      if (!tournamentId) {
        return NextResponse.json(
          { error: 'Tournament ID is required for registration payment' },
          { status: 400 }
        )
      }

      paymentIntent = await PaymentService.createRegistrationPayment(
        amount,
        session.user.id,
        tournamentId,
        currency
      )
    } else if (type === 'auction') {
      if (!auctionId || !lotId) {
        return NextResponse.json(
          { error: 'Auction ID and lot ID are required for auction payment' },
          { status: 400 }
        )
      }

      paymentIntent = await PaymentService.createAuctionPayment(
        amount,
        session.user.id,
        auctionId,
        lotId,
        currency
      )
    } else {
      return NextResponse.json(
        { error: 'Invalid payment type. Must be "registration" or "auction"' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      paymentIntent,
    })
  } catch (error) {
    console.error('Payment intent creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create payment intent' },
      { status: 500 }
    )
  }
}
