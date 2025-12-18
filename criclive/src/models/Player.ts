import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IPlayer extends Document {
  _id: string
  name: string
  age: number
  role: 'Batsman' | 'Bowler' | 'All-Rounder' | 'Wicket-Keeper'
  club: Types.ObjectId
  tournament: Types.ObjectId
  image_url?: string
  stats?: {
    matches?: number
    runs?: number
    wickets?: number
    average?: number
  }
  auctionPrice?: number
  status: 'pending' | 'approved'
  createdAt: Date
  updatedAt: Date
}

const PlayerSchema = new Schema<IPlayer>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 50,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: 16,
      max: 50,
    },
    role: {
      type: String,
      enum: ['Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper'],
      required: true,
      index: true,
    },
    club: {
      type: Schema.Types.ObjectId,
      ref: 'Club',
      required: true,
      index: true,
    },
    tournament: {
      type: Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
      index: true,
    },
    image_url: {
      type: String,
      trim: true,
    },
    stats: {
      matches: { type: Number, min: 0, default: 0 },
      runs: { type: Number, min: 0, default: 0 },
      wickets: { type: Number, min: 0, default: 0 },
      average: { type: Number, min: 0, default: 0 },
    },
    auctionPrice: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'approved'],
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

// Compound indexes for efficient queries
PlayerSchema.index({ tournament: 1, status: 1 })
PlayerSchema.index({ club: 1, tournament: 1 })
PlayerSchema.index({ tournament: 1, role: 1 })

export default mongoose.models.Player ||
  mongoose.model<IPlayer>('Player', PlayerSchema)
