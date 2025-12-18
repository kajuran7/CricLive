import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ITournament extends Document {
  _id: string
  name: string
  shortId: string
  owner: Types.ObjectId
  status: 'draft' | 'open_registration' | 'auction' | 'closed'
  budgetPerClub: number
  maxPlayersPerClub: number
  description?: string
  clubs: Types.ObjectId[]
  players: Types.ObjectId[]
  auctionSettings: {
    baseBid: number
    incrementAmount: number
    timeLimitPerBid: number
  }
  createdAt: Date
  updatedAt: Date
}

const TournamentSchema = new Schema<ITournament>(
  {
    name: {
      type: String,
      required: [true, 'Tournament name is required'],
      trim: true,
      maxlength: 100,
    },
    shortId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
      match: /^[a-zA-Z0-9-_]+$/,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'open_registration', 'auction', 'closed'],
      default: 'draft',
      index: true,
    },
    budgetPerClub: {
      type: Number,
      required: [true, 'Budget per club is required'],
      min: 100,
      max: 100000,
    },
    maxPlayersPerClub: {
      type: Number,
      required: [true, 'Max players per club is required'],
      min: 5,
      max: 25,
      default: 11,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    clubs: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Club',
      },
    ],
    players: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Player',
      },
    ],
    auctionSettings: {
      baseBid: {
        type: Number,
        required: true,
        min: 1,
        default: 10,
      },
      incrementAmount: {
        type: Number,
        required: true,
        min: 1,
        default: 10,
      },
      timeLimitPerBid: {
        type: Number,
        required: true,
        min: 5,
        max: 300,
        default: 20,
      },
    },
  },
  {
    timestamps: true,
  }
)

// Compound indexes for efficient queries
TournamentSchema.index({ owner: 1, status: 1 })
TournamentSchema.index({ status: 1, createdAt: -1 })

export default mongoose.models.Tournament ||
  mongoose.model<ITournament>('Tournament', TournamentSchema)
