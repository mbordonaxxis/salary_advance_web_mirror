import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that require authentication
const protectedRoutes = [
  '/',
  '/dashboard',
  '/companies',
  '/fundings',
  '/employees',
  '/advances',
  '/cnab',
  '/reports',
  '/settings',
  '/profile'
]

// Routes that should redirect to dashboard if authenticated
const authRoutes = ['/login']

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value
  const { pathname } = request.nextUrl
  
  console.log('🔍 Middleware - Pathname:', pathname, 'Token:', token ? 'exists' : 'missing')

  // For mock mode, we'll be more permissive and let the client-side handle auth
  // This is because mock tokens are stored in localStorage, not cookies
  
  // Check if route is auth-only (login, etc)
  const isAuthRoute = authRoutes.includes(pathname)

  // Only redirect from login to dashboard if we have a cookie token (real API)
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // For all other routes, let the client-side auth handle it
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
} 