import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

// Rate limiting map
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()

// Rate limit configuration
const RATE_LIMIT = {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // max requests per window
  apiMaxRequests: 50, // max API requests per window
  skipSuccessfulRequests: false,
}

function rateLimit(ip: string, isAPI = false): boolean {
  const now = Date.now()
  const maxRequests = isAPI ? RATE_LIMIT.apiMaxRequests : RATE_LIMIT.maxRequests

  const userData = rateLimitMap.get(ip) || { count: 0, lastReset: now }

  // Reset counter if window has passed
  if (now - userData.lastReset > RATE_LIMIT.windowMs) {
    userData.count = 0
    userData.lastReset = now
  }

  userData.count++
  rateLimitMap.set(ip, userData)

  return userData.count <= maxRequests
}

// Protected routes that require authentication
const protectedRoutes = [
  '/owner',
  '/club',
  '/api/tournaments',
  '/api/registration',
  '/api/auction',
  '/api/owners',
]

// Public API routes that don't require auth
const publicAPIRoutes = ['/api/auth', '/api/socket']

// Owner-only routes
const ownerOnlyRoutes = ['/owner', '/api/tournaments']

// Club owner routes
const clubOwnerRoutes = ['/club', '/api/registration', '/api/auction']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const ip =
    (request as any).ip || request.headers.get('x-forwarded-for') || '127.0.0.1'

  // Apply rate limiting
  const isAPI = pathname.startsWith('/api')
  if (!rateLimit(ip, isAPI)) {
    return new NextResponse(
      JSON.stringify({ error: 'Too many requests. Please try again later.' }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': '60',
        },
      }
    )
  }

  // Check if route requires authentication
  const isProtectedRoute = protectedRoutes.some(
    (route) =>
      pathname.startsWith(route) &&
      !publicAPIRoutes.some((pub) => pathname.startsWith(pub))
  )

  if (isProtectedRoute) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Redirect to login if not authenticated
    if (!token) {
      if (isAPI) {
        return new NextResponse(
          JSON.stringify({ error: 'Authentication required' }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        )
      } else {
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
      }
    }

    // Check role-based access for owner routes
    if (ownerOnlyRoutes.some((route) => pathname.startsWith(route))) {
      // In a real app, you'd check the user's role from the database
      // For now, we'll assume all authenticated users can access owner routes
      // This should be enhanced with proper role checking
    }
  }

  // Security headers
  const response = NextResponse.next()

  // Enhanced security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')

  // Enhanced CSP header for better security
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://js.stripe.com https://checkout.stripe.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' blob: data: https: https://stripe.com;
    font-src 'self' https://fonts.gstatic.com;
    connect-src 'self' wss: ws: https://api.stripe.com https://checkout.stripe.com;
    media-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self' https://checkout.stripe.com;
    frame-src https://js.stripe.com https://checkout.stripe.com;
    frame-ancestors 'none';
    upgrade-insecure-requests;
    require-trusted-types-for 'script';
  `
    .replace(/\s{2,}/g, ' ')
    .trim()

  response.headers.set('Content-Security-Policy', cspHeader)

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
