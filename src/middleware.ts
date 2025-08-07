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
  const { pathname } = request.nextUrl
  
  // Para modo mock, deixar o client-side lidar com autenticação
  // Não fazer redirecionamentos automáticos no middleware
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