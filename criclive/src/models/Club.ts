import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IClub extends Document {
  name: string
  owner: mongoose.Types.ObjectId
  tournament: mongoose.Types.ObjectId
  players: mongoose.Types.ObjectId[]
  currentBudget: number
  totalSpent: number
  createdAt: Date
  updatedAt: Date
}

const ClubSchema = new Schema<IClub>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tournament: {
      type: Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    players: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Player',
      },
    ],
    currentBudget: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
ClubSchema.index({ tournament: 1 })
ClubSchema.index({ owner: 1 })
ClubSchema.index({ tournament: 1, owner: 1 }, { unique: true }) // One club per owner per tournament

// Prevent model re-compilation in development
const Club: Model<IClub> =
  mongoose.models.Club || mongoose.model<IClub>('Club', ClubSchema)

export default Club
