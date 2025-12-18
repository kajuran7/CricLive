import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IBid {
  bidder: Types.ObjectId
  amount: number
  timestamp: Date
}

export interface IAuction extends Document {
  _id: string
  title: string
  description: string
  images: string[]
  startingBid: number
  currentBid: number
  highestBidder?: Types.ObjectId
  bids: IBid[]
  status: 'upcoming' | 'live' | 'completed' | 'cancelled'
  startTime: Date
  endTime: Date
  createdBy: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const BidSchema = new Schema<IBid>({
  bidder: {
    type: Schema.Types.ObjectId,
    ref: 'Player',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
})

const AuctionSchema = new Schema<IAuction>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    images: [
      {
        type: String,
        trim: true,
      },
    ],
    startingBid: {
      type: Number,
      required: [true, 'Starting bid is required'],
      min: 1,
    },
    currentBid: {
      type: Number,
      default: function () {
        return this.startingBid
      },
    },
    highestBidder: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
    },
    bids: [BidSchema],
    status: {
      type: String,
      enum: ['upcoming', 'live', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

// Add index for real-time queries
AuctionSchema.index({ status: 1, startTime: 1 })
AuctionSchema.index({ endTime: 1 })

export default mongoose.models.Auction ||
  mongoose.model<IAuction>('Auction', AuctionSchema)
