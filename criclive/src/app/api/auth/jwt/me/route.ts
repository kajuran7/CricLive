import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/db/mongodb'
import User from '@/models/User'
import { authenticateJWT, createErrorResponse, createSuccessResponse } from '@/lib/auth/jwt-middleware'

export async function GET(request: NextRequest) {
  try {
    // Authenticate JWT token
    const authResult = authenticateJWT(request)
    
    if (authResult.error || !authResult.user) {
      return createErrorResponse(authResult.error || 'Authentication failed', 401)
    }

    await connectToDatabase()

    // Get user data from database
    const user = await User.findById(authResult.user.id)
      .select('-password')
      .populate('clubs', 'name')
      .populate('tournaments', 'name')

    if (!user) {
      return createErrorResponse('User not found', 404)
    }

    return createSuccessResponse({
      success: true,
      user,
      message: 'User data retrieved successfully'
    })

  } catch (error) {
    console.error('Get user error:', error)
    return createErrorResponse('Internal server error', 500)
  }
}

