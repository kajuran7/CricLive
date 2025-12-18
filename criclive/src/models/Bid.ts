import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IBid extends Document {
  tournament: mongoose.Types.ObjectId
  lot: mongoose.Types.ObjectId
  club: mongoose.Types.ObjectId
  amount: number
  isWinning: boolean
  createdAt: Date
  updatedAt: Date
}

const BidSchema = new Schema<IBid>(
  {
    tournament: {
      type: Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    lot: {
      type: Schema.Types.ObjectId,
      ref: 'AuctionLot',
      required: true,
    },
    club: {
      type: Schema.Types.ObjectId,
      ref: 'Club',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    isWinning: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
BidSchema.index({ tournament: 1 })
BidSchema.index({ lot: 1 })
BidSchema.index({ club: 1 })
BidSchema.index({ lot: 1, amount: -1 })
BidSchema.index({ tournament: 1, createdAt: -1 })
BidSchema.index({ lot: 1, createdAt: -1 })

// Prevent model re-compilation in development
const Bid: Model<IBid> =
  mongoose.models.Bid || mongoose.model<IBid>('Bid', BidSchema)

export default Bid
