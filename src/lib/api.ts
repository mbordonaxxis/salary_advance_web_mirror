import { APIResponse, PaginatedResponse, APIError, User, UserRole, ListCompanyResponse, CompanyResponseDTO, CompanyCreateDTO, CompanyUpdateDTO, ListFundingResponse, FundingResponseDTO, CreateFundingRequest, UpdateFundingRequest, ListEmployeeResponse, EmployeeResponseDTO, EmployeeCreateDTO, EmployeeUpdateDTO } from '@/types'
import { getFromStorage, removeFromStorage, setToStorage } from './utils'

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8082/api/v1'
const TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID || 'a5e2a598-d165-4be7-94f9-bfd347704a7f' // INNOVA Atualizada

// Cookie utilities
const setCookie = (name: string, value: string, days: number = 7) => {
  if (typeof document === 'undefined') return
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`
}

const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null
  return document.cookie.split('; ').find(row => row.startsWith(name + '='))?.split('=')[1] || null
}

const deleteCookie = (name: string) => {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
}

// Token management
export const tokenManager = {
  getToken: (): string | null => {
    return getFromStorage('auth_token', null)
  },
  
  setToken: (token: string): void => {
    setToStorage('auth_token', token)
    setCookie('auth_token', token, 7) // Also save in cookie for middleware
  },
  
  getRefreshToken: (): string | null => {
    return getFromStorage('refresh_token', null)
  },
  
  setRefreshToken: (token: string): void => {
    setToStorage('refresh_token', token)
    setCookie('refresh_token', token, 7) // Also save in cookie
  },
  
  clearTokens: (): void => {
    removeFromStorage('auth_token')
    removeFromStorage('refresh_token')
    removeFromStorage('user')
    deleteCookie('auth_token')
    deleteCookie('refresh_token')
  },
  
  getUser: (): User | null => {
    return getFromStorage('user', null)
  },
  
  setUser: (user: User): void => {
    setToStorage('user', user)
  }
}

// HTTP Client with interceptors
class APIClient {
  private baseURL: string
  private tenantId: string

  constructor(baseURL: string, tenantId: string) {
    this.baseURL = baseURL
    this.tenantId = tenantId
  }
  
  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    const token = tokenManager.getToken()
    const user = tokenManager.getUser()
    
    // Build headers
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    
    // Merge additional headers
    if (options.headers) {
      const additionalHeaders = new Headers(options.headers)
      additionalHeaders.forEach((value, key) => {
        headers[key] = value
      })
    }
    
    // Add authorization header
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
    
    // Add tenant header (usar do usuário quando disponível)
    headers['x-tenantId'] = (user && (user as any).tenant_id) ? (user as any).tenant_id : this.tenantId
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: headers as HeadersInit,
      })
      
      // Handle 401 - Token expired
      if (response.status === 401) {
        const refreshToken = tokenManager.getRefreshToken()
        if (refreshToken) {
          try {
            const refreshResponse = await this.refreshAuthToken(refreshToken)
            tokenManager.setToken(refreshResponse.token)
            tokenManager.setRefreshToken(refreshResponse.refresh_token)
            
            // Retry original request with new token
            headers.Authorization = `Bearer ${refreshResponse.token}`
            const retryResponse = await fetch(url, { ...options, headers: headers as HeadersInit })
            
            if (!retryResponse.ok) {
              throw new Error(`HTTP ${retryResponse.status}: ${retryResponse.statusText}`)
            }
            
            return await retryResponse.json()
          } catch (refreshError) {
            // Refresh failed, redirect to login
            tokenManager.clearTokens()
            if (typeof window !== 'undefined') {
              window.location.href = '/login'
            }
            throw refreshError
          }
        } else {
          // No refresh token, redirect to login
          tokenManager.clearTokens()
          if (typeof window !== 'undefined') {
            window.location.href = '/login'
          }
          throw new Error('Authentication required')
        }
      }
      
      if (!response.ok) {
        let message = `HTTP ${response.status}: ${response.statusText}`
        try {
          const data = await response.json()
          if (data?.message) message = data.message
        } catch {}
        throw new Error(message)
      }
      
      // Attempt to parse JSON; if empty body, return empty object
      const text = await response.text()
      return text ? JSON.parse(text) : ({} as T)
    } catch (error) {
      throw error
    }
  }

  private async refreshAuthToken(refreshToken: string): Promise<{ token: string; refresh_token: string }> {
    const response = await fetch(`${this.baseURL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    if (!response.ok) {
      throw new Error('Failed to refresh token')
    }

    return await response.json()
  }

  private buildQueryString(params?: Record<string, any>): string {
    if (!params) return ''
    const usp = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      usp.append(key, String(value))
    })
    const qs = usp.toString()
    return qs ? `?${qs}` : ''
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const qs = this.buildQueryString(params)
    return this.request<T>(`${endpoint}${qs}`)
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    })
  }

  async upload<T>(endpoint: string, file: File, additionalData?: Record<string, any>): Promise<T> {
    const formData = new FormData()
    formData.append('file', file)
    
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value))
      })
    }
    
    const token = tokenManager.getToken()
    const user = tokenManager.getUser()
    
    const headers: Record<string, string> = {}
    
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
    
    if (user && (user.role === 'COMPANY' || user.role === 'FUNDING') && (user as any).tenant_id) {
      headers['x-tenantId'] = (user as any).tenant_id
    } else {
      headers['x-tenantId'] = this.tenantId
    }
    
    return this.request<T>(endpoint, {
      method: 'POST',
      headers: headers as HeadersInit,
      body: formData,
    })
  }
}

const http = new APIClient(API_BASE_URL, TENANT_ID)
export const realAPI = {
  get: <T>(endpoint: string, params?: Record<string, any>) => http.get<T>(endpoint, params),
  post: <T>(endpoint: string, data?: any) => http.post<T>(endpoint, data),
  put: <T>(endpoint: string, data?: any) => http.put<T>(endpoint, data),
  patch: <T>(endpoint: string, data?: any) => http.patch<T>(endpoint, data),
  delete: <T>(endpoint: string) => http.delete<T>(endpoint),
  upload: <T>(endpoint: string, file: File, additionalData?: Record<string, any>) => http.upload<T>(endpoint, file, additionalData),
}

// Domain adapters (reais)
export const employeesAPI = {
  list(companyId: string) {
    return http.get(`/companies/${companyId}/employees`)
  },
  get(companyId: string, employeeId: string) {
    return http.get(`/companies/${companyId}/employees/${employeeId}`)
  },
  create(companyId: string, data: any) {
    return http.post(`/companies/${companyId}/employees`, data)
  },
  update(companyId: string, employeeId: string, data: any) {
    return http.put(`/companies/${companyId}/employees/${employeeId}`, data)
  },
  delete(companyId: string, employeeId: string) {
    return http.delete(`/companies/${companyId}/employees/${employeeId}`)
  },
}

export const companiesAPI = {
  list(params?: Record<string, any>) {
    return http.get('/companies', params)
  },
  get(companyId: string) {
    return http.get(`/companies/${companyId}`)
  },
  create(data: any) {
    return http.post('/companies', data)
  },
  update(companyId: string, data: any) {
    return http.put(`/companies/${companyId}`, data)
  },
  delete(companyId: string) {
    return http.delete(`/companies/${companyId}`)
  },
}

export const fundingsAPI = {
  list(params?: Record<string, any>) {
    return http.get('/fundings', params)
  },
  get(fundingId: string) {
    return http.get(`/fundings/${fundingId}`)
  },
  create(data: any) {
    return http.post('/fundings', data)
  },
  update(fundingId: string, data: any) {
    return http.put(`/fundings/${fundingId}`, data)
  },
  delete(fundingId: string) {
    return http.delete(`/fundings/${fundingId}`)
  },
}

export const advancesAPI = {
  async list(params?: Record<string, any>) {
    const user = tokenManager.getUser() as any
    // Backend expõe GET /companies/:id/advances para Company/Admin
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : undefined
    if (companyId) {
      try {
        return await http.get(`/companies/${companyId}/advances`, params)
      } catch (e: any) {
        const msg = String(e?.message || '').toLowerCase()
        if (msg.includes('not found') || msg.includes('404')) {
          return []
        }
        throw e
      }
    }
    // Fallback para perfis sem company_id: retorna vazio
    return []
  },
  get(id: string) {
    // Não há rota genérica mapeada no backend; manter assinatura por compatibilidade
    return http.get(`/advances/${id}`)
  },
  approve(id: string, notes?: string) {
    return http.post(`/advances/${id}/approve`, { notes })
  },
  reject(id: string, reason: string) {
    return http.post(`/advances/${id}/reject`, { reason })
  },
  async getStats(params?: Record<string, any>) {
    // Não há rota explícita de stats no back; retornar vazio para não quebrar tela
    try {
      return await http.get('/advances/stats', params)
    } catch {
      return { total: 0, totalAmount: 0, averageAmount: 0, approvalRate: 0, pending: 0 }
    }
  },
}

export const dashboardAPI = {
  getStats() {
    return http.get('/dashboard/statistics')
  },
  getCharts() {
    return http.get('/dashboard/monthly-summary')
  },
}

export const authAPI = {
  login(email: string, password: string) {
    return http.post('/auth/login', { email, password })
  },
}

// CNAB API (real)
export const cnabAPI = {
  upload(file: File, operationType: 'payroll' | 'bill_payment') {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    const path = operationType === 'bill_payment' 
      ? `/companies/${companyId}/cnab/bill-payment/upload`
      : `/companies/${companyId}/cnab/upload`
    return http.upload(path, file)
  },
  async list() {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    try {
      return await http.get(`/companies/${companyId}/cnab/files`)
    } catch (e: any) {
      const msg = String(e?.message || '').toLowerCase()
      if (msg.includes('not found') || msg.includes('404')) {
        return []
      }
      throw e
    }
  },
  get(id: string) {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    return http.get(`/companies/${companyId}/cnab/files/${id}`)
  },
  getRecords(fileId: string) {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    return http.get(`/companies/${companyId}/cnab/files/${fileId}/records`)
  },
  reprocess(id: string) {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    return http.post(`/companies/${companyId}/cnab/files/${id}/reprocess`)
  },
  download(id: string) {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    return http.get(`/companies/${companyId}/cnab/files/${id}/download`)
  },
}

// Error handler for React Query
export function handleAPIError(error: unknown): APIError {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return error as APIError
  }
  
  return {
    message: 'Ocorreu um erro inesperado',
    timestamp: new Date().toISOString(),
  }
}

// Request interceptor for role-based filtering
export function buildAPIParams(baseParams: Record<string, any> = {}): Record<string, any> {
  const user = tokenManager.getUser()
  
  if (!user) return baseParams
  
  // Admin can filter by company_id and funding_id via query params
  if (user.role === 'ADMIN') {
    return baseParams
  }
  
  // Company and Funding users are automatically filtered by tenant
  return baseParams
} 