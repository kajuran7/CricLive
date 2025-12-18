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

    // Get the current token from the request
    const authHeader = request.headers.get('authorization')
    const currentToken = authHeader?.substring(7) // Remove 'Bearer ' prefix

    // Add current token to blacklist
    if (currentToken) {
      blacklistToken(currentToken)
    }

    // Update user's last logout time
    await User.findByIdAndUpdate(authResult.user.id, {
      lastLogoutAt: new Date()
    })

    return createSuccessResponse({
      success: true,
      message: 'All sessions logged out successfully',
      user: {
        id: authResult.user.id,
        name: authResult.user.name,
        email: authResult.user.email
      },
      note: 'Current session has been terminated. All other sessions will be invalidated on next request.'
    })

  } catch (error) {
    console.error('Logout all error:', error)
    return createErrorResponse('Internal server error', 500)
  }
}

// Also handle GET requests for logout-all (for compatibility)
export async function GET(request: NextRequest) {
  return POST(request)
}

