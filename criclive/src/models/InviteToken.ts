import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IInviteToken extends Document {
  tournament: mongoose.Types.ObjectId
  type: 'registration' | 'auction'
  role: 'club_owner'
  token: string
  expiresAt: Date
  usedAt?: Date
  usedBy?: mongoose.Types.ObjectId
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const InviteTokenSchema = new Schema<IInviteToken>(
  {
    tournament: {
      type: Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    type: {
      type: String,
      enum: ['registration', 'auction'],
      required: true,
    },
    role: {
      type: String,
      enum: ['club_owner'],
      required: true,
      default: 'club_owner',
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    usedAt: {
      type: Date,
    },
    usedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
InviteTokenSchema.index({ tournament: 1 })
InviteTokenSchema.index({ tournament: 1, type: 1 })
InviteTokenSchema.index({ isActive: 1, expiresAt: 1 })

// TTL index to automatically delete expired tokens
InviteTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

// Prevent model re-compilation in development
const InviteToken: Model<IInviteToken> =
  mongoose.models.InviteToken ||
  mongoose.model<IInviteToken>('InviteToken', InviteTokenSchema)

export default InviteToken
