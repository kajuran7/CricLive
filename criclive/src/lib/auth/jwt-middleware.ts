import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { env } from '@/lib/config/env'
import { isTokenBlacklisted } from './token-blacklist'

export interface JWTPayload {
  id: string
  email: string
  name: string
  role: 'tournament_owner' | 'club_owner' | 'viewer'
  iat: number
  exp: number
}

/**
 * JWT Authentication Middleware
 * Extracts and validates JWT token from Authorization header
 */
export function authenticateJWT(request: NextRequest): { user: JWTPayload | null; error?: string } {
  try {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { user: null, error: 'No token provided' }
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix
    
    if (!token) {
      return { user: null, error: 'Invalid token format' }
    }

    // Check if token is blacklisted
    if (isTokenBlacklisted(token)) {
      return { user: null, error: 'Token has been revoked' }
    }

    // Verify JWT token
    const decoded = jwt.verify(token, env.get('NEXTAUTH_SECRET')) as JWTPayload
    
    // Check if token is expired
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return { user: null, error: 'Token expired' }
    }

    return { user: decoded }
  } catch (error) {
    console.error('JWT verification error:', error)
    return { user: null, error: 'Invalid token' }
  }
}

/**
 * Role-based authorization middleware
 */
export function requireRole(allowedRoles: ('tournament_owner' | 'club_owner' | 'viewer')[]) {
  return function(request: NextRequest): { user: JWTPayload | null; error?: string } {
    const authResult = authenticateJWT(request)
    
    if (authResult.error || !authResult.user) {
      return authResult
    }

    if (!allowedRoles.includes(authResult.user.role)) {
      return { user: null, error: 'Insufficient permissions' }
    }

    return authResult
  }
}

/**
 * Generate JWT token for user
 */
export function generateJWTToken(user: any): string {
  const payload: JWTPayload = {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
  }
  
  return jwt.sign(payload, env.get('NEXTAUTH_SECRET'), { algorithm: 'HS256' })
}

/**
 * Verify JWT token
 */
export function verifyJWTToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, env.get('NEXTAUTH_SECRET')) as JWTPayload
  } catch (error) {
    return null
  }
}

/**
 * Helper function to create error response
 */
export function createErrorResponse(message: string, status: number = 401) {
  return NextResponse.json(
    { error: message },
    { status }
  )
}

/**
 * Helper function to create success response
 */
export function createSuccessResponse(data: any, status: number = 200) {
  return NextResponse.json(data, { status })
}
