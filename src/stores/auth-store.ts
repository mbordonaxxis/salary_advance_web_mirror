import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authAPI } from '@/lib/client'
import { tokenManager } from '@/lib/api'

interface AuthState {
  user: any | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  fetchProfile: () => Promise<void>
  checkAuth: () => Promise<void>
}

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

    // Verificar se a string base64 é válida
    if (!base64 || base64.length === 0) {
      return null
    }

    // Decodificar com validação extra
    let decoded = ''
    try {
      decoded = atob(base64)
    } catch (e) {
      console.error('Erro ao decodificar base64:', e)
      return null
    }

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
    console.error('Erro ao decodificar JWT:', error)
    return null
  }
}

function buildUserFromToken(token: string): any | null {
  try {
    if (!token || typeof token !== 'string') {
      console.warn('Token inválido ou não fornecido')
      return null
    }

    const claims = decodeJWT(token)
    if (!claims) {
      console.warn('Não foi possível decodificar o token')
      return null
    }

    const role = claims.role ? claims.role.toString().toUpperCase() : ''

    if (!role) {
      console.warn('Token não contém role válido')
      return null
    }


    const user = {
      id: claims.sub || claims.id || '',
      name: claims.name || '',
      email: claims.email || '',
      role,
      tenant_id: claims.tenant_id || claims.company_id || claims.funding_id || claims.provider_id || claims.corporate_partner_id || '',
      company_id: claims.company_id || '',
      funding_id: claims.funding_id || '',
      provider_id: claims.provider_id || '',
      corporate_partner_id: claims.corporate_partner_id || '',
    }


    // Verificar se temos pelo menos um ID válido
    if (!user.id) {
      console.warn('Token não contém ID de usuário válido')
      return null
    }

    return user
  } catch (error) {
    console.error('Erro ao construir usuário do token:', error)
    return null
  }
}

export const useAuthStore = create<AuthState>()(persist(
  (set, get) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null,

    login: async (email: string, password: string) => {
      set({ loading: true, error: null })
      try {
        const resp: any = await authAPI.login(email, password)
        const token = resp?.token || resp?.access_token
        let user = resp?.user || get().user
        tokenManager.setToken(token)
        if (resp?.refresh_token) tokenManager.setRefreshToken(resp.refresh_token)
        if (!user) {
          user = buildUserFromToken(token)
        }
        if (user && token) tokenManager.setUser(user)
        if (token && user) { set({ user, token, isAuthenticated: true, loading: false }) } else { set({ error: 'Credenciais inválidas', loading: false }) }
      } catch (err: any) {
        set({ error: err?.message || 'Falha no login', loading: false })
      }
    },

    logout: () => {
      tokenManager.clearTokens()
      set({ user: null, token: null, isAuthenticated: false })
    },

    fetchProfile: async () => {
      const stored = tokenManager.getUser()
      if (stored) set({ user: stored, isAuthenticated: true })
    },

    checkAuth: async () => {
      try {
        set({ loading: true })
        const token = tokenManager.getToken()
        let user = tokenManager.getUser()
        
        if (token && !user) {
          try {
            user = buildUserFromToken(token)
            if (user && token) tokenManager.setUser(user)
          } catch (error) {
            console.error('Erro ao decodificar token:', error)
            // Se não conseguir decodificar o token, limpar tudo
            tokenManager.clearTokens()
            set({ isAuthenticated: false, user: null, token: null, loading: false })
            return
          }
        }
        
        if (!token || !user) {
          set({ isAuthenticated: false, user: null, token: null, loading: false })
          return
        }
        
        set({ user, token, isAuthenticated: true, loading: false, error: null })
      } catch (error) {
        console.error('Erro na verificação de autenticação:', error)
        // Em caso de erro, limpar estado e não quebrar a aplicação
        tokenManager.clearTokens()
        set({ isAuthenticated: false, user: null, token: null, loading: false, error: null })
      }
    },
  }),
  { name: 'auth-store' }
)) 