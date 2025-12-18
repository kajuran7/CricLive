import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAuctionLot extends Document {
  tournament: mongoose.Types.ObjectId
  player: mongoose.Types.ObjectId
  status: 'queued' | 'active' | 'sold' | 'unsold'
  currentPrice: number
  basePrice: number
  winnerClub?: mongoose.Types.ObjectId
  bids: mongoose.Types.ObjectId[]
  startTime?: Date
  endTime?: Date
  timeLimit: number // in seconds
  createdAt: Date
  updatedAt: Date
}

const AuctionLotSchema = new Schema<IAuctionLot>(
  {
    tournament: {
      type: Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    player: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
    status: {
      type: String,
      enum: ['queued', 'active', 'sold', 'unsold'],
      default: 'queued',
    },
    currentPrice: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    winnerClub: {
      type: Schema.Types.ObjectId,
      ref: 'Club',
    },
    bids: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Bid',
      },
    ],
    startTime: {
      type: Date,
    },
    endTime: {
      type: Date,
    },
    timeLimit: {
      type: Number,
      required: true,
      min: 5,
      max: 300,
      default: 20,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
AuctionLotSchema.index({ tournament: 1 })
AuctionLotSchema.index({ tournament: 1, status: 1 })
AuctionLotSchema.index({ player: 1 })
AuctionLotSchema.index({ status: 1 })
AuctionLotSchema.index({ tournament: 1, player: 1 }, { unique: true })

// Prevent model re-compilation in development
const AuctionLot: Model<IAuctionLot> =
  mongoose.models.AuctionLot ||
  mongoose.model<IAuctionLot>('AuctionLot', AuctionLotSchema)

export default AuctionLot
