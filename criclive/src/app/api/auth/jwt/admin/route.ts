import { NextRequest, NextResponse } from 'next/server'
import { requireRole, createErrorResponse, createSuccessResponse } from '@/lib/auth/jwt-middleware'

export async function GET(request: NextRequest) {
  try {
    // Require tournament_owner or club_owner role
    const authResult = requireRole(['tournament_owner', 'club_owner'])(request)
    
    if (authResult.error || !authResult.user) {
      return createErrorResponse(authResult.error || 'Authentication failed', 401)
    }

    return createSuccessResponse({
      success: true,
      message: `Welcome ${authResult.user.name}! You have admin access.`,
      user: {
        id: authResult.user.id,
        name: authResult.user.name,
        email: authResult.user.email,
        role: authResult.user.role
      },
      permissions: {
        canCreateTournaments: authResult.user.role === 'tournament_owner',
        canManageClubs: authResult.user.role === 'club_owner',
        canViewAll: true
      }
    })

  } catch (error) {
    console.error('Admin route error:', error)
    return createErrorResponse('Internal server error', 500)
  }
}

