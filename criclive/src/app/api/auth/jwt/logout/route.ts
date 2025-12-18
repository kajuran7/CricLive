import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/db/mongodb'
import User from '@/models/User'
import { authenticateJWT, createErrorResponse, createSuccessResponse } from '@/lib/auth/jwt-middleware'
import { blacklistToken } from '@/lib/auth/token-blacklist'

export async function POST(request: NextRequest) {
  try {
    // Authenticate JWT token to get user info
    const authResult = authenticateJWT(request)
    
    if (authResult.error || !authResult.user) {
      return createErrorResponse(authResult.error || 'Authentication failed', 401)
    }

    await connectToDatabase()

    // Get the token from the request
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.substring(7) // Remove 'Bearer ' prefix

    // Add token to blacklist
    if (token) {
      blacklistToken(token)
    }

    // Update user's last logout time (optional - for audit purposes)
    await User.findByIdAndUpdate(authResult.user.id, {
      lastLogoutAt: new Date()
    })

    return createSuccessResponse({
      success: true,
      message: 'Logout successful',
      user: {
        id: authResult.user.id,
        name: authResult.user.name,
        email: authResult.user.email
      }
    })

  } catch (error) {
    console.error('Logout error:', error)
    return createErrorResponse('Internal server error', 500)
  }
}

// Also handle GET requests for logout (for compatibility)
export async function GET(request: NextRequest) {
  return POST(request)
}
