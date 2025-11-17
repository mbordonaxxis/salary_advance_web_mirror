import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

function decodeJWT(token: string): any | null {
  try {
    if (!token || typeof token !== 'string') {
      return null
    }

    const parts = token.split('.')
    if (parts.length !== 3) {
      return null
    }

    const base64Url = parts[1]
    if (!base64Url) {
      return null
    }

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')

    if (!base64 || base64.length === 0) {
      return null
    }

    const decoded = Buffer.from(base64, 'base64').toString('utf-8')
    if (!decoded) {
      return null
    }

    const jsonPayload = decodeURIComponent(
      decoded.split('').map(c => {
        const hex = c.charCodeAt(0).toString(16)
        return '%' + ('00' + hex).slice(-2)
      }).join('')
    )

    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Middleware JWT decode error:', error)
    return null
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rotas públicas que não precisam de autenticação
  const publicRoutes = ['/login', '/forgot-password', '/reset-password', '/api']
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

  // Se for rota pública, permitir acesso
  if (isPublicRoute) {
    return NextResponse.next()
  }

  const token = request.cookies.get('auth_token')?.value
  
  // Se não tem token, redirecionar para login
  if (!token) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Verificar se token é válido
  const claims = decodeJWT(token)
  if (!claims) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  const role = (claims?.role || '').toString().toUpperCase()
  
  // Bloquear EMPLOYEE no portal web
  if (role === 'EMPLOYEE') {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('error', 'not_allowed')
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|public).*)'],
}
