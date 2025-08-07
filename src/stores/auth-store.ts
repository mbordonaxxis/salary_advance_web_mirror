import { create } from 'zustand'
import { User, AuthResponse, LoginRequest, LoginResponse, UserProfileResponse } from '@/types'
import { tokenManager } from '@/lib/api'
import { mockLogin } from '@/lib/mock-data'

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  error: string | null
  company_id: string | null
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  checkAuth: () => Promise<void>
  clearError: () => void
}

// Real API functions
const realLogin = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8082/api/v1'}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Erro no login')
  }

  return response.json()
}

const realGetProfile = async (token: string): Promise<UserProfileResponse> => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8082/api/v1'}/auth/me`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Erro ao buscar perfil')
  }

  return response.json()
}

// Função para decodificar JWT e extrair claims
function decodeJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(''))
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Erro ao decodificar JWT:', error)
    return null
  }
}

// Função para extrair company_id do token
function extractCompanyIdFromToken(token: string): string | null {
  const claims = decodeJWT(token)
  return claims?.company_id || null
}

export const useAuthStore = create<AuthState & AuthActions>((set, get) => ({
  user: null,
  token: null,
  loading: false,
  isAuthenticated: false,
  error: null,
  company_id: null,

  login: async (email: string, password: string) => {
    set({ loading: true, error: null })
    
    try {
      // Use only mock login
      const mockUser = await mockLogin(email, password)
      
      // Store mock tokens and user
      tokenManager.setToken('mock-token')
      tokenManager.setRefreshToken('mock-refresh-token')
      tokenManager.setUser(mockUser)
      
      set({
        user: mockUser,
        token: 'mock-token',
        isAuthenticated: true,
        loading: false,
        company_id: mockUser.tenant_id || mockUser.company_id || null
      })
      
      console.log('Login successful with mock data:', mockUser)
    } catch (error: any) {
      set({
        error: error.message,
        loading: false
      })
    }
  },

  logout: () => {
    tokenManager.clearTokens()
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
    })
    
    // Redirect to login page
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  },
  
  checkAuth: async () => {
    console.log('🔍 Checking auth...')
    set({ loading: true })
    
    const token = tokenManager.getToken()
    const user = tokenManager.getUser()
    
    console.log('Token:', token ? 'exists' : 'missing')
    console.log('User:', user ? 'exists' : 'missing')
    
    if (!token || !user) {
      console.log('❌ No token or user found, setting as not authenticated')
      set({ isAuthenticated: false, user: null, token: null, loading: false })
      return
    }
    
    // For mock mode, just use stored user data
    console.log('✅ Using mock stored user data')
    set({ 
      user, 
      token, 
      isAuthenticated: true, 
      loading: false,
      error: null,
      company_id: user.tenant_id || user.company_id || null
    })
  },

  clearError: () => {
    set({ error: null })
  },


})) 