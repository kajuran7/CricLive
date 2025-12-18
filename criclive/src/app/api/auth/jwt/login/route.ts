import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import connectToDatabase from '@/lib/db/mongodb'
import User from '@/models/User'
import { generateJWTToken, createErrorResponse, createSuccessResponse } from '@/lib/auth/jwt-middleware'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return createErrorResponse('Email and password are required', 400)
    }

    await connectToDatabase()

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')

    if (!user || !user.isActive) {
      return createErrorResponse('Invalid credentials', 401)
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return createErrorResponse('Invalid credentials', 401)
    }

    // Update last login
    await User.findByIdAndUpdate(user._id, {
      lastLoginAt: new Date()
    })

    // Generate JWT token
    const token = generateJWTToken(user)

    // Return user data and token
    const { password: _, ...userData } = user.toObject()

    return createSuccessResponse({
      success: true,
      user: userData,
      token,
      message: 'Login successful'
    })

  } catch (error) {
    console.error('Login error:', error)
    return createErrorResponse('Internal server error', 500)
  }
}
