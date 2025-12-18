import Stripe from 'stripe'

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-07-30.basil',
    })
  : null

export interface PaymentIntent {
  id: string
  amount: number
  currency: string
  status: string
  client_secret: string
}

export interface PaymentMethod {
  id: string
  type: string
  card?: {
    brand: string
    last4: string
    exp_month: number
    exp_year: number
  }
}

export class PaymentService {
  // Create payment intent for tournament registration
  static async createRegistrationPayment(
    amount: number,
    playerId: string,
    tournamentId: string,
    currency: string = 'inr'
  ): Promise<PaymentIntent> {
    if (!stripe) {
      throw new Error('Stripe is not configured')
    }
    
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount * 100, // Convert to cents
        currency: currency.toLowerCase(),
        metadata: {
          playerId,
          tournamentId,
          type: 'registration',
        },
        automatic_payment_methods: {
          enabled: true,
        },
      })

      return {
        id: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
        client_secret: paymentIntent.client_secret!,
      }
    } catch (error) {
      console.error('Error creating payment intent:', error)
      throw new Error('Failed to create payment intent')
    }
  }

  // Create payment intent for auction purchase
  static async createAuctionPayment(
    amount: number,
    bidderId: string,
    auctionId: string,
    lotId: string,
    currency: string = 'inr'
  ): Promise<PaymentIntent> {
    if (!stripe) {
      throw new Error('Stripe is not configured')
    }
    
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount * 100, // Convert to cents
        currency: currency.toLowerCase(),
        metadata: {
          bidderId,
          auctionId,
          lotId,
          type: 'auction',
        },
        automatic_payment_methods: {
          enabled: true,
        },
      })

      return {
        id: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
        client_secret: paymentIntent.client_secret!,
      }
    } catch (error) {
      console.error('Error creating auction payment intent:', error)
      throw new Error('Failed to create auction payment intent')
    }
  }

  // Confirm payment
  static async confirmPayment(paymentIntentId: string): Promise<boolean> {
    if (!stripe) {
      throw new Error('Stripe is not configured')
    }
    
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
      return paymentIntent.status === 'succeeded'
    } catch (error) {
      console.error('Error confirming payment:', error)
      return false
    }
  }

  // Get payment details
  static async getPaymentDetails(paymentIntentId: string) {
    if (!stripe) {
      throw new Error('Stripe is not configured')
    }
    
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
      return {
        id: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
        metadata: paymentIntent.metadata,
        created: paymentIntent.created,
      }
    } catch (error) {
      console.error('Error retrieving payment details:', error)
      throw new Error('Failed to retrieve payment details')
    }
  }

  // Refund payment
  static async refundPayment(paymentIntentId: string, amount?: number) {
    if (!stripe) {
      throw new Error('Stripe is not configured')
    }
    
    try {
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? amount * 100 : undefined, // Convert to cents
      })

      return {
        id: refund.id,
        amount: refund.amount / 100,
        currency: refund.currency,
        status: refund.status,
      }
    } catch (error) {
      console.error('Error refunding payment:', error)
      throw new Error('Failed to refund payment')
    }
  }
}
