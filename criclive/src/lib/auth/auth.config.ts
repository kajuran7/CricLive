import { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import connectToDatabase from '@/lib/db/mongodb'
import User, { IUser } from '@/models/User'
import { z } from 'zod'
import { env } from '@/lib/config/env'

// Input validation schema
const loginSchema = z.object({
  email: z.string().email('Invalid email address').transform(val => val.toLowerCase().trim()),
  password: z.string().min(1, 'Password is required')
})

// Rate limiting for login attempts
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>()

const MAX_LOGIN_ATTEMPTS = 5
const LOCKOUT_DURATION = 15 * 60 * 1000 // 15 minutes

function isRateLimited(email: string): boolean {
  const attempts = loginAttempts.get(email)
  if (!attempts) return false
  
  const now = Date.now()
  if (now - attempts.lastAttempt > LOCKOUT_DURATION) {
    loginAttempts.delete(email)
    return false
  }
  
  return attempts.count >= MAX_LOGIN_ATTEMPTS
}

function recordLoginAttempt(email: string): void {
  const attempts = loginAttempts.get(email) || { count: 0, lastAttempt: 0 }
  attempts.count++
  attempts.lastAttempt = Date.now()
  loginAttempts.set(email, attempts)
}

export const authConfig: NextAuthConfig = {
  secret: env.get('NEXTAUTH_SECRET'),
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
        try {
          // Validate input
          const validatedCredentials = loginSchema.parse(credentials)
          const { email, password } = validatedCredentials

          // Check rate limiting
          if (isRateLimited(email)) {
            throw new Error('Too many login attempts. Please try again in 15 minutes.')
          }

          // Connect to database
          await connectToDatabase()
          
          // Find user by email
          const user = await User.findOne({ email }).select('+password')
          
          if (!user) {
            recordLoginAttempt(email)
            return null
          }

          // Type assertion to ensure _id is available
          const userDoc = user as IUser

          // Verify password
          if (!user.password) {
            throw new Error('Account not properly configured. Please contact support.')
          }

          const isPasswordValid = await bcrypt.compare(password, user.password)
          
          if (!isPasswordValid) {
            recordLoginAttempt(email)
            return null
          }

          // Reset login attempts on successful login
          loginAttempts.delete(email)

          return {
            id: (userDoc._id as mongoose.Types.ObjectId).toString(),
            email: userDoc.email,
            name: userDoc.name,
            role: userDoc.role,
          }
        } catch (error) {
          console.error('Authentication error:', error)
          if (error instanceof z.ZodError) {
            throw new Error('Invalid input data')
          }
          throw error
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.email = user.email
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.email = token.email as string
      }
      return session
    },
  },
  events: {
    async signIn({ user, account }) {
      console.log(`User ${user.email} signed in successfully`)
    },
    async signOut() {
      console.log(`User signed out`)
    },
  },
}
