import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import connectToDatabase from '@/lib/db/mongodb'
import User from '@/models/User'
import { generateJWTToken, createErrorResponse, createSuccessResponse } from '@/lib/auth/jwt-middleware'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role = 'viewer' } = await request.json()

    if (!name || !email || !password) {
      return createErrorResponse('Name, email, and password are required', 400)
    }

    // Validate role
    const validRoles = ['tournament_owner', 'club_owner', 'viewer']
    if (!validRoles.includes(role)) {
      return createErrorResponse('Invalid role. Must be one of: tournament_owner, club_owner, viewer', 400)
    }

    await connectToDatabase()

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })

    if (existingUser) {
      return createErrorResponse('User already exists', 400)
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      isActive: true
    })

    // Generate JWT token
    const token = generateJWTToken(user)

    // Return user data and token
    const { password: _, ...userData } = user.toObject()

    return createSuccessResponse({
      success: true,
      user: userData,
      token,
      message: 'Registration successful'
    }, 201)

  } catch (error) {
    console.error('Registration error:', error)
    return createErrorResponse('Internal server error', 500)
  }
}
