# CricLive - Complete Implementation Guide

## 🎯 Overview

This guide will help you implement the complete CricLive project structure with MongoDB Atlas integration. Follow these steps to build a production-ready cricket tournament management application.

## 📋 Implementation Checklist

### Phase 1: Project Setup ✅
- [x] Project structure created
- [x] MongoDB Atlas connection configured
- [x] TypeScript configuration updated
- [x] Environment variables template created

### Phase 2: Core Infrastructure
- [ ] Database models implementation
- [ ] Authentication system setup
- [ ] API routes implementation
- [ ] Basic UI components

### Phase 3: Core Features
- [ ] Tournament management
- [ ] Player registration
- [ ] Live auction system
- [ ] Payment integration

### Phase 4: Advanced Features
- [ ] Real-time notifications
- [ ] QR code generation
- [ ] Email system
- [ ] Admin dashboard

### Phase 5: Production Ready
- [ ] Testing implementation
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Deployment configuration

## 🗄️ Database Models Implementation

### 1. User Model (`src/models/User.ts`)
```typescript
import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  email: string
  name: string
  password: string
  role: 'tournament_owner' | 'club_owner' | 'player' | 'admin'
  isActive: boolean
  lastLoginAt?: Date
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
  role: {
    type: String,
    enum: ['tournament_owner', 'club_owner', 'player', 'admin'],
    default: 'player',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastLoginAt: Date,
}, {
  timestamps: true,
})

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
```

### 2. Tournament Model (`src/models/Tournament.ts`)
```typescript
import mongoose, { Schema, Document } from 'mongoose'

export interface ITournament extends Document {
  name: string
  description: string
  startDate: Date
  endDate: Date
  maxTeams: number
  maxPlayersPerTeam: number
  registrationFee: number
  status: 'draft' | 'open' | 'in_progress' | 'completed' | 'cancelled'
  owner: mongoose.Types.ObjectId
  teams: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
}

const TournamentSchema = new Schema<ITournament>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  maxTeams: {
    type: Number,
    required: true,
    min: 2,
  },
  maxPlayersPerTeam: {
    type: Number,
    required: true,
    min: 1,
    max: 15,
  },
  registrationFee: {
    type: Number,
    default: 0,
    min: 0,
  },
  status: {
    type: String,
    enum: ['draft', 'open', 'in_progress', 'completed', 'cancelled'],
    default: 'draft',
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  teams: [{
    type: Schema.Types.ObjectId,
    ref: 'Team',
  }],
}, {
  timestamps: true,
})

export default mongoose.models.Tournament || mongoose.model<ITournament>('Tournament', TournamentSchema)
```

### 3. Player Model (`src/models/Player.ts`)
```typescript
import mongoose, { Schema, Document } from 'mongoose'

export interface IPlayer extends Document {
  user: mongoose.Types.ObjectId
  tournament: mongoose.Types.ObjectId
  team?: mongoose.Types.ObjectId
  role: 'batsman' | 'bowler' | 'all_rounder' | 'wicket_keeper'
  skillLevel: 'beginner' | 'intermediate' | 'advanced'
  medicalConditions?: string
  emergencyContact: {
    name: string
    phone: string
    relationship: string
  }
  registrationFee: number
  paymentStatus: 'pending' | 'paid' | 'refunded'
  status: 'registered' | 'approved' | 'rejected'
  createdAt: Date
  updatedAt: Date
}

const PlayerSchema = new Schema<IPlayer>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  tournament: {
    type: Schema.Types.ObjectId,
    ref: 'Tournament',
    required: true,
  },
  team: {
    type: Schema.Types.ObjectId,
    ref: 'Team',
  },
  role: {
    type: String,
    enum: ['batsman', 'bowler', 'all_rounder', 'wicket_keeper'],
    required: true,
  },
  skillLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true,
  },
  medicalConditions: String,
  emergencyContact: {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    relationship: {
      type: String,
      required: true,
    },
  },
  registrationFee: {
    type: Number,
    default: 0,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending',
  },
  status: {
    type: String,
    enum: ['registered', 'approved', 'rejected'],
    default: 'registered',
  },
}, {
  timestamps: true,
})

export default mongoose.models.Player || mongoose.model<IPlayer>('Player', PlayerSchema)
```

## 🔐 Authentication Implementation

### 1. NextAuth Configuration (`src/lib/auth/auth.config.ts`)
```typescript
import { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import connectToDatabase from '@/lib/db/mongodb'
import User from '@/models/User'

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          await connectToDatabase()
          
          const user = await User.findOne({ 
            email: credentials.email.toLowerCase() 
          }).select('+password')

          if (!user || !user.isActive) {
            return null
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          )

          if (!isPasswordValid) {
            return null
          }

          // Update last login
          await User.findByIdAndUpdate(user._id, {
            lastLoginAt: new Date()
          })

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
          }
        } catch (error) {
          console.error('Auth error:', error)
          return null
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role as string
      }
      return session
    },
  },
}
```

## 🚀 API Routes Implementation

### 1. Tournament API (`src/app/api/tournaments/route.ts`)
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Tournament from '@/models/Tournament'

export async function GET() {
  try {
    await connectToDatabase()
    
    const tournaments = await Tournament.find({ status: 'open' })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
    
    return NextResponse.json(tournaments)
  } catch (error) {
    console.error('Error fetching tournaments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tournaments' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'tournament_owner' && session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    await connectToDatabase()
    
    const body = await request.json()
    
    const tournament = await Tournament.create({
      ...body,
      owner: session.user.id,
    })

    const populatedTournament = await Tournament.findById(tournament._id)
      .populate('owner', 'name email')
    
    return NextResponse.json(populatedTournament, { status: 201 })
  } catch (error) {
    console.error('Error creating tournament:', error)
    return NextResponse.json(
      { error: 'Failed to create tournament' },
      { status: 500 }
    )
  }
}
```

## 🎨 UI Components Implementation

### 1. Button Component (`src/components/ui/Button.tsx`)
```typescript
import React from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: React.ReactNode
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
        {
          'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500': variant === 'primary',
          'bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-500': variant === 'secondary',
          'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-blue-500': variant === 'outline',
          'text-gray-700 hover:bg-gray-100 focus:ring-gray-500': variant === 'ghost',
          'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500': variant === 'danger',
          'px-3 py-1.5 text-sm': size === 'sm',
          'px-4 py-2 text-sm': size === 'md',
          'px-6 py-3 text-base': size === 'lg',
        },
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  )
}
```

## 🎯 Core Features Implementation

### 1. Tournament Creation Form
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function TournamentForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    maxTeams: 8,
    maxPlayersPerTeam: 11,
    registrationFee: 0,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/tournaments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const tournament = await response.json()
        router.push(`/tournaments/${tournament._id}`)
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to create tournament')
      }
    } catch (error) {
      console.error('Error creating tournament:', error)
      alert('Failed to create tournament')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Tournament Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      
      <Input
        label="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        as="textarea"
        rows={3}
      />
      
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Start Date"
          type="date"
          value={formData.startDate}
          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
          required
        />
        
        <Input
          label="End Date"
          type="date"
          value={formData.endDate}
          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          required
        />
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <Input
          label="Max Teams"
          type="number"
          value={formData.maxTeams}
          onChange={(e) => setFormData({ ...formData, maxTeams: parseInt(e.target.value) })}
          min={2}
          max={32}
          required
        />
        
        <Input
          label="Players per Team"
          type="number"
          value={formData.maxPlayersPerTeam}
          onChange={(e) => setFormData({ ...formData, maxPlayersPerTeam: parseInt(e.target.value) })}
          min={1}
          max={15}
          required
        />
        
        <Input
          label="Registration Fee"
          type="number"
          value={formData.registrationFee}
          onChange={(e) => setFormData({ ...formData, registrationFee: parseFloat(e.target.value) })}
          min={0}
          step={0.01}
        />
      </div>
      
      <Button type="submit" loading={loading} className="w-full">
        Create Tournament
      </Button>
    </form>
  )
}
```

## 🔧 Next Steps

### Immediate Actions:
1. **Set up MongoDB Atlas** following the setup guide
2. **Configure environment variables** in `.env.local`
3. **Test the connection** with `npm run test-atlas`
4. **Implement the core models** as shown above
5. **Create basic API routes** for CRUD operations
6. **Build the UI components** for forms and displays

### Development Workflow:
1. **Start with authentication** - implement login/register
2. **Build tournament management** - create, view, edit tournaments
3. **Add player registration** - sign up for tournaments
4. **Implement auction system** - real-time bidding
5. **Add payment integration** - Stripe payments
6. **Create admin dashboard** - manage everything

### Testing Strategy:
1. **Unit tests** for components and utilities
2. **Integration tests** for API routes
3. **E2E tests** for user workflows
4. **Performance testing** for real-time features

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

---

This implementation guide provides a solid foundation for building the CricLive application. Follow the phases systematically to ensure a robust and scalable application.
