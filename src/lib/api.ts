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
    
    // Add tenant header (white label)
    headers['X-Tenant-ID'] = this.tenantId
    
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
        const errorData = await response.json().catch(() => ({}))
        const error: APIError = {
          message: errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          code: errorData.code,
          field: errorData.field,
          details: errorData.details,
          timestamp: new Date().toISOString(),
        }
        throw error
      }
      
      return await response.json()
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw {
          message: 'Erro de conexão. Verifique sua internet.',
          code: 'NETWORK_ERROR',
          timestamp: new Date().toISOString(),
        } as APIError
      }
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
  
  // HTTP Methods
  async get<T = any>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = params 
      ? `${endpoint}?${new URLSearchParams(params).toString()}`
      : endpoint
    
    return this.request<T>(url, { method: 'GET' })
  }
  
  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }
  
  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }
  
  async patch<T = any>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    })
  }
  
  async delete<T = any>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
  
  // File upload
  async upload<T = any>(endpoint: string, file: File, additionalData?: Record<string, any>): Promise<T> {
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
    
    if (user && (user.role === 'COMPANY' || user.role === 'FUNDING') && user.tenant_id) {
      headers['X-Tenant-ID'] = user.tenant_id
    }
    
    return this.request<T>(endpoint, {
      method: 'POST',
      headers: headers as HeadersInit,
      body: formData,
    })
  }
}

// Create API client instance
export const api = new APIClient(API_BASE_URL, TENANT_ID)

// API Services
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post<APIResponse<{ token: string; refresh_token: string; user: User }>>('/auth/login', credentials),
  
  logout: () => api.post('/auth/logout'),
  
  me: () => api.get<APIResponse<User>>('/auth/me'),
  
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  
  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),
}

export const companiesAPI = {
  // List companies
  list: async (params?: { page?: number; page_size?: number }): Promise<ListCompanyResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString())
    
    const response = await api.get(`/companies?${searchParams.toString()}`)
    return response
  },

  // Get company by ID
  get: async (id: string): Promise<CompanyResponseDTO> => {
    const response = await api.get(`/companies/${id}`)
    return response
  },

  // Create company
  create: async (data: CompanyCreateDTO): Promise<CompanyResponseDTO> => {
    const response = await api.post('/companies', data)
    return response
  },

  // Update company
  update: async (id: string, data: CompanyUpdateDTO): Promise<CompanyResponseDTO> => {
    const response = await api.put(`/companies/${id}`, data)
    return response
  },

  // Delete company
  delete: async (id: string): Promise<void> => {
    await api.delete(`/companies/${id}`)
  }
}

// Fundings API
export const fundingsAPI = {
  // List fundings
  list: async (params?: { page?: number; page_size?: number }): Promise<ListFundingResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString())
    
    const response = await api.get(`/fundings?${searchParams.toString()}`)
    return response
  },

  // Get funding by ID
  get: async (id: string): Promise<FundingResponseDTO> => {
    const response = await api.get(`/fundings/${id}`)
    return response
  },

  // Create funding
  create: async (data: CreateFundingRequest): Promise<FundingResponseDTO> => {
    const response = await api.post('/fundings', data)
    return response
  },

  // Update funding
  update: async (id: string, data: UpdateFundingRequest): Promise<FundingResponseDTO> => {
    const response = await api.put(`/fundings/${id}`, data)
    return response
  },

  // Delete funding
  delete: async (id: string): Promise<void> => {
    await api.delete(`/fundings/${id}`)
  }
}

// Employees API
export const employeesAPI = {
  // List employees by company
  list: async (companyId: string, params?: { page?: number; page_size?: number }): Promise<ListEmployeeResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString())
    
    const response = await api.get(`/companies/${companyId}/employees?${searchParams.toString()}`)
    return response
  },

  // Get employee by ID
  get: async (companyId: string, employeeId: string): Promise<EmployeeResponseDTO> => {
    const response = await api.get(`/companies/${companyId}/employees/${employeeId}`)
    return response
  },

  // Create employee
  create: async (companyId: string, data: EmployeeCreateDTO): Promise<EmployeeResponseDTO> => {
    const response = await api.post(`/companies/${companyId}/employees`, data)
    return response
  },

  // Update employee
  update: async (companyId: string, employeeId: string, data: EmployeeUpdateDTO): Promise<EmployeeResponseDTO> => {
    const response = await api.put(`/companies/${companyId}/employees/${employeeId}`, data)
    return response
  },

  // Delete employee
  delete: async (companyId: string, employeeId: string): Promise<void> => {
    await api.delete(`/companies/${companyId}/employees/${employeeId}`)
  }
}

export const dashboardAPI = {
  get: (params?: { company_id?: string; funding_id?: string; date_range?: string }) =>
    api.get<APIResponse<any>>('/dashboard', params),
  
  getStats: (params?: any) => api.get<APIResponse<any>>('/dashboard/stats', params),
  
  getCharts: (params?: any) => api.get<APIResponse<any>>('/dashboard/charts', params),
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

export default api 