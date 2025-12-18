import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ITeam extends Document {
  _id: string
  name: string
  captain: Types.ObjectId
  players: Types.ObjectId[]
  maxPlayers: number
  createdAt: Date
  updatedAt: Date
}

const TeamSchema = new Schema<ITeam>(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      unique: true,
      trim: true,
    },
    captain: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
    players: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Player',
      },
    ],
    maxPlayers: {
      type: Number,
      default: 11,
      min: 1,
      max: 15,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.models.Team || mongoose.model<ITeam>('Team', TeamSchema)
