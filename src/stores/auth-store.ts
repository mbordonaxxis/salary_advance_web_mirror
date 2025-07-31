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
      // Try real API first
      const loginResponse = await realLogin(email, password)
      
      // Get user profile
      const userProfile = await realGetProfile(loginResponse.access_token)
      
      // Extract company_id from token
      const company_id = extractCompanyIdFromToken(loginResponse.access_token)
      
      const user: User = {
        id: userProfile.id,
        name: userProfile.name,
        email: userProfile.email,
        role: userProfile.role.toUpperCase() as 'ADMIN' | 'COMPANY' | 'FUNDING',
        tenant_id: userProfile.entity_id || undefined,
        created_at: userProfile.created_at,
        updated_at: userProfile.updated_at
      }
      
      // Store tokens
      tokenManager.setToken(loginResponse.access_token)
      tokenManager.setRefreshToken(loginResponse.refresh_token)
      
      set({
        user,
        token: loginResponse.access_token,
        isAuthenticated: true,
        loading: false,
        company_id
      })
      
      console.log('Login successful with real API:', user)
    } catch (error: any) {
      console.error('Real API login failed, falling back to mock:', error)
      
      // Fallback to mock login
      try {
        const mockUser = await mockLogin(email, password)
        set({
          user: mockUser,
          token: 'mock-token',
          isAuthenticated: true,
          loading: false,
          company_id: mockUser.tenant_id || null
        })
      } catch (mockError: any) {
        set({
          error: mockError.message,
          loading: false
        })
      }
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
    
    // Try to validate token with real API
    try {
      const userProfile = await realGetProfile(token)
      
             // Update user data from backend
       const updatedUser: User = {
         id: userProfile.id,
         name: userProfile.name,
         email: userProfile.email,
         role: userProfile.role.toUpperCase() as 'ADMIN' | 'COMPANY' | 'FUNDING',
         tenant_id: userProfile.entity_id || undefined,
         created_at: userProfile.created_at,
         updated_at: userProfile.updated_at
       }
      
      tokenManager.setUser(updatedUser)
      
      console.log('✅ Token validated with real API')
      set({ 
        user: updatedUser, 
        token, 
        isAuthenticated: true, 
        loading: false,
        error: null 
      })
    } catch (error) {
      console.log('❌ Token validation failed, using stored user data')
      // For mock mode or invalid token, just use stored user data
      set({ 
        user, 
        token, 
        isAuthenticated: true, 
        loading: false,
        error: null 
      })
    }
  },

  clearError: () => {
    set({ error: null })
  },
})) 