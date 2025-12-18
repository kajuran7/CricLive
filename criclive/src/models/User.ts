import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUser extends Document {
  email: string
  name: string
  password: string
  role: 'tournament_owner' | 'club_owner' | 'viewer'
  clubs: mongoose.Types.ObjectId[]
  tournaments: mongoose.Types.ObjectId[]
  lastLoginAt?: Date
  lastLogoutAt?: Date
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email',
      ],
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    password: {
      type: String,
      required: true,
      select: false, // Don't include password in queries by default
      minlength: 8,
    },
    role: {
      type: String,
      enum: ['tournament_owner', 'club_owner', 'viewer'],
      required: true,
      default: 'viewer',
    },
    clubs: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Club',
      },
    ],
    tournaments: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Tournament',
      },
    ],
    lastLoginAt: {
      type: Date,
    },
    lastLogoutAt: {
      type: Date,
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
UserSchema.index({ role: 1 })
UserSchema.index({ tournaments: 1 })

// Prevent model re-compilation in development
const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema)

export default User
