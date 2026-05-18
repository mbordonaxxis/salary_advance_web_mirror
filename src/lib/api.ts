import { APIResponse, PaginatedResponse, APIError, User, UserRole, ListCompanyResponse, CompanyResponseDTO, CompanyCreateDTO, CompanyUpdateDTO, ListFundingResponse, FundingResponseDTO, CreateFundingRequest, UpdateFundingRequest, ListEmployeeResponse, EmployeeResponseDTO, EmployeeCreateDTO, EmployeeUpdateDTO, Company, Funding, Provider, ProviderResponseDTO, ListProviderResponse, CreateProviderRequest, UpdateProviderRequest, BnsAccount, BnsPixKey, PartnerMe, PartnerCompanySummary, PartnerSplitTransaction, PartnerStatementResponse, PartnerStatementSummary, AdvanceStatus } from '@/types'
import { getFromStorage, removeFromStorage, setToStorage } from './utils'
import { API_BASE_URL, TENANT_ID } from './config'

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

    // Se for FormData, não definir Content-Type (o browser define com boundary)
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
    if (isFormData && headers['Content-Type']) {
      delete headers['Content-Type']
    }
    
    // Add authorization header (padronizar em lowercase para evitar duplicado)
    if (token) {
      headers['authorization'] = `Bearer ${token}`
      if ((headers as any)['Authorization']) delete (headers as any)['Authorization']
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
            // Tentar refresh do token
            const refreshResponse = await this.refreshAuthToken(refreshToken)
            
            // Salvar novos tokens
            tokenManager.setToken(refreshResponse.token)
            tokenManager.setRefreshToken(refreshResponse.refresh_token)
            
            // Re-tentar a requisição original com o novo token
            headers['authorization'] = `Bearer ${refreshResponse.token}`
            const retryResponse = await fetch(url, {
              ...options,
              headers: headers as HeadersInit,
            })
            
            if (retryResponse.ok) {
              const text = await retryResponse.text()
              return text ? JSON.parse(text) : ({} as T)
            } else {
              // Se ainda der erro, limpar tokens e redirecionar
              tokenManager.clearTokens()
              if (typeof window !== 'undefined') {
                window.location.href = '/login'
              }
              throw new Error('Sessão expirada. Por favor, faça login novamente.')
            }
          } catch (refreshError) {
            // Se refresh falhar, limpar tokens e redirecionar
            tokenManager.clearTokens()
            if (typeof window !== 'undefined') {
              window.location.href = '/login'
            }
            throw new Error('Sessão expirada. Por favor, faça login novamente.')
          }
        } else {
          // Sem refresh token, limpar tokens e redirecionar
          tokenManager.clearTokens()
          if (typeof window !== 'undefined') {
            window.location.href = '/login'
          }
          throw new Error('Sessão expirada. Por favor, faça login novamente.')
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
    const response = await fetch(`${this.baseURL}/salary-advance/auth/refresh`, {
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
    
    return this.request<T>(endpoint, {
      method: 'POST',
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
  list(companyId: string, params?: { page?: number; page_size?: number }) {
    return http.get(`/companies/${companyId}/employees`, params as any)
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
  syncConexa(companyId: string) {
    return http.post<{ total_sent: number }>(`/companies/${companyId}/employees/sync-conexa`)
  },
  terminate(companyId: string, employeeId: string) {
    return http.post(`/companies/${companyId}/employees/${employeeId}/terminate`)
  },
}

export const companiesAPI = {
  list(params?: Record<string, any>) {
    return http.get('/companies', params)
  },
  get(companyId: string) {
    return http.get<Company>(`/companies/${companyId}`)
  },
  create(data: any) {
    return http.post<Company>('/companies', data)
  },
  update(companyId: string, data: any) {
    return http.put<Company>(`/companies/${companyId}`, data)
  },
  updateProviderCommission(companyId: string, data: { provider_id: string; provider_commission_percentage: number }) {
    return http.put<Company>(`/companies/${companyId}/provider-commission`, data)
  },
  delete(companyId: string) {
    return http.delete(`/companies/${companyId}`)
  },
  // Company-Funding Assignment methods
  getFundingAssignments(companyId: string) {
    return http.get(`/companies/${companyId}/fundings`)
  },
  assignFunding(companyId: string, data: { funding_id: string; is_primary: boolean }) {
    return http.post(`/companies/${companyId}/fundings`, data)
  },
  removeFundingAssignment(companyId: string, assignmentId: string) {
    return http.delete(`/companies/${companyId}/fundings/${assignmentId}`)
  },
  setPrimaryFunding(companyId: string, fundingId: string) {
    return http.put(`/companies/${companyId}/fundings/${fundingId}/primary`)
  },
  getAllFundingAssignments() {
    return http.get('/company-funding-assignments')
  },
  createBnsAccount(companyId: string) {
    return http.post<{ message: string }>(`/companies/${companyId}/create-bns-account`, {})
  },
  getBnsAccount(companyId: string) {
    return http.get<BnsAccount[]>(`/companies/${companyId}/bns-account`)
  },
  getBnsPixKeys(companyId: string) {
    return http.get<BnsPixKey[]>(`/companies/${companyId}/bns-pix-keys`)
  },
}

export const fundingsAPI = {
  list(params?: Record<string, any>) {
    return http.get('/fundings', params)
  },
  get(fundingId: string) {
    return http.get<Funding>(`/fundings/${fundingId}`)
  },
  create(data: any) {
    return http.post<Funding>('/fundings', data)
  },
  update(fundingId: string, data: any) {
    return http.put<Funding>(`/fundings/${fundingId}`, data)
  },
  delete(fundingId: string) {
    return http.delete(`/fundings/${fundingId}`)
  },
  createBnsAccount(fundingId: string) {
    return http.post<{ message: string }>(`/fundings/${fundingId}/create-bns-account`, {})
  },
  getBnsAccount(fundingId: string) {
    return http.get<BnsAccount[]>(`/fundings/${fundingId}/bns-account`)
  },
  getBnsPixKeys(fundingId: string) {
    return http.get<BnsPixKey[]>(`/fundings/${fundingId}/bns-pix-keys`)
  },
}

export const providersAPI = {
  list(params?: Record<string, any>) {
    return http.get('/providers', params)
  },
  get(providerId: string) {
    return http.get<Provider>(`/providers/${providerId}`)
  },
  create(data: any) {
    return http.post<Provider>('/providers', data)
  },
  update(providerId: string, data: any) {
    return http.put<Provider>(`/providers/${providerId}`, data)
  },
  delete(providerId: string) {
    return http.delete(`/providers/${providerId}`)
  },
  getCompanies(providerId: string) {
    return http.get(`/providers/${providerId}/companies`)
  },
  createBnsAccount(providerId: string) {
    return http.post<{ message: string }>(`/providers/${providerId}/create-bns-account`, {})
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
  async listGlobal(params?: Record<string, any>) {
    // Endpoint global para advances (sem tenant específico)
    return http.get('/advances/global', params)
  },
  async getCompanyStats() {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : undefined
    if (!companyId) return { total: 0, totalAmount: 0, averageAmount: 0, approvalRate: 0, pending: 0 }
    return http.get(`/companies/${companyId}/advances/stats`)
  },
  async getGlobalStats() {
    // Endpoint global para stats (sem tenant específico)
    return http.get('/advances/global/stats')
  },
  get(id: string) {
    const user = tokenManager.getUser() as any
    if (user?.role === 'FUNDING') {
      // Para funding, usar endpoint global
      return http.get(`/advances/global/${id}`)
    } else {
      // Para company/admin, usar endpoint por tenant
      return http.get(`/advances/${id}`)
    }
  },
  approve(id: string, notes?: string) {
    return http.post(`/advances/${id}/approve`, { notes })
  },
  reject(id: string, reason: string) {
    return http.post(`/advances/${id}/reject`, { reason })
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

// Dashboards segmentados
export const dashboardCompanyAPI = {
  async getStats() {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    return http.get(`/companies/${companyId}/dashboard`)
  },
  async getKpiStats(companyId: string) {
    return http.get<{
      active_employees: number
      payroll_amount: number
      advances_month: number
      amount_month: number
      total_fees: number
      pending_approvals: number
    }>(`/companies/${companyId}/dashboard/stats`)
  },
  async getMonthly(params?: { months?: number }) {
    const user = tokenManager.getUser() as any
    const companyId = user?.company_id || user?.tenant_id || TENANT_ID
    return http.get(`/companies/${companyId}/dashboard/monthly`, params as any)
  },
  async getTopEmployees(params?: { limit?: number }) {
    const user = tokenManager.getUser() as any
    const companyId = user?.company_id || user?.tenant_id || TENANT_ID
    return http.get(`/companies/${companyId}/dashboard/top-employees`, params as any)
  },
  async getRecentActivity(params?: { limit?: number }) {
    const user = tokenManager.getUser() as any
    const companyId = user?.company_id || user?.tenant_id || TENANT_ID
    return http.get(`/companies/${companyId}/dashboard/recent-activity`, params as any)
  },
}

export const dashboardAdminAPI = {
  getStats() { return http.get('/admin/dashboard/stats') },
  getMonthly(params?: { months?: number }) { return http.get('/admin/dashboard/monthly', params as any) },
  getTopCompanies(params?: { limit?: number }) { return http.get('/admin/dashboard/top-companies', params as any) },
  getRecentActivity(params?: { limit?: number }) { return http.get('/admin/dashboard/recent-activity', params as any) },
  getSystemStatus() { return http.get('/admin/system/status') },
}

export const dashboardFundingAPI = {
  async getStats() {
    return http.get('/funding/dashboard/stats')
  },
  async getMonthly(params?: { months?: number }) {
    return http.get('/funding/dashboard/monthly', params as any)
  },
  async getTopCompanies(params?: { limit?: number }) {
    return http.get('/funding/dashboard/companies', params as any)
  },
  async getRecentActivity(params?: { limit?: number }) {
    return http.get('/funding/dashboard/recent-activity', params as any)
  },
}

// Funding Dashboard API
export const fundingDashboardAPI = {
  async getDashboard(): Promise<any> {
    return http.get('/funding/dashboard')
  },
  async getStats(): Promise<any> {
    return http.get('/funding/dashboard/stats')
  },
  async getCompanies(): Promise<any> {
    return http.get('/funding/dashboard/companies')
  }
}

// Funding Service (wraps real endpoints for funding pages)
export const fundingService = {
  async getPerformance() {
    const stats: any = await http.get('/funding/dashboard/stats')
    return {
      data: {
        totalInvested: stats?.total_invested ?? stats?.totalInvested ?? 0,
        totalReturned: stats?.total_returned ?? stats?.totalReturned ?? 0,
        roi: stats?.roi ?? 0,
        monthlyReturn: stats?.monthly_return ?? stats?.monthlyReturn ?? 0,
        projectedAnnualReturn: (stats?.monthly_return ?? stats?.monthlyReturn ?? 0) * 12,
        defaultRate: stats?.default_rate ?? stats?.defaultRate ?? 0,
        activeAdvances: stats?.active_advances ?? stats?.activeAdvances ?? 0,
        completedAdvances: stats?.completed_advances ?? stats?.completedAdvances ?? 0,
      }
    }
  },
  async getCompanies(params?: any) {
    const data: any = await http.get('/funding/dashboard/companies', params)
    const items = Array.isArray(data) ? data : (data?.items ?? data?.data ?? [])
    return { data: items, total: items.length, page: params?.page || 1, pageSize: params?.pageSize || items.length }
  },
  async getMonthlyPerformance() {
    const data: any = await http.get('/funding/dashboard/monthly')
    const items = Array.isArray(data) ? data : (data?.items ?? data?.data ?? [])
    return { data: items }
  },
  async getInvestmentHistory() {
    return { data: [] }
  },
}

export const authAPI = {
  login(email: string, password: string) {
    return http.post('/salary-advance/auth/login', { email, password })
  },
  register(data: { email: string; password: string; name: string; company_name?: string }) {
    return http.post('/salary-advance/auth/register', data)
  },
  forgotPassword(email: string) {
    return http.post('/salary-advance/auth/forgot-password', { email })
  },
  resetPassword(token: string, newPassword: string) {
    return http.post('/salary-advance/auth/reset-password', { token, new_password: newPassword })
  },
}

// Employees Import (CSV)
export const employeesImportAPI = {
  upload(file: File) {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    return http.upload(`/companies/${companyId}/employees/upload`, file) // Corrigido para usar rota do BFF
  },
  async list(params?: { page?: number; page_size?: number; }) {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    const resp: any = await http.get(`/companies/${companyId}/employees-import/files`, params as any) // Updated path
    const rawItems = Array.isArray(resp?.items) ? resp.items : (Array.isArray(resp) ? resp : (resp?.data || []))
    const mapStatus = (s: string): string => {
      const v = (s || '').toLowerCase()
      if (v === 'received') return 'uploaded'
      return v || 'uploaded'
    }
    const items = (rawItems as any[]).map((f: any) => ({
      id: f.id ?? f.ID ?? '',
      filename: f.filename ?? f.Filename ?? '',
      status: mapStatus(f.status ?? f.Status ?? ''),
      total_records: f.total_records ?? f.TotalRecords ?? 0,
      processed_records: f.processed_records ?? f.ProcessedRecords ?? 0,
      failed_records: f.failed_records ?? f.FailedRecords ?? 0,
      created_at: f.created_at ?? f.uploaded_at ?? f.UploadedAt ?? f.CreatedAt ?? null,
      processed_at: f.processed_at ?? f.ProcessedAt ?? ((f.status ?? f.Status) === 'processed' ? (f.updated_at ?? f.UpdatedAt ?? null) : null),
      uploaded_by_user_name: f.uploaded_by_user_name ?? f.UploadedByUserName ?? null,
    }))
    return {
      items,
      total: resp?.total ?? items.length,
      page: resp?.page ?? (params?.page ?? 1),
      page_size: resp?.page_size ?? (params?.page_size ?? items.length),
      total_pages: resp?.total_pages ?? 1,
    }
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
  async list(params?: { page?: number; page_size?: number; status?: string; search?: string; }) {
    const user = tokenManager.getUser() as any
    const companyId = (user && user.company_id) ? user.company_id : (user && user.tenant_id) ? user.tenant_id : TENANT_ID
    const resp: any = await http.get(`/companies/${companyId}/cnab/files`, params as any)
    const rawItems = Array.isArray(resp?.items) ? resp.items : (Array.isArray(resp) ? resp : (resp?.data || []))
    const mapStatus = (s: string): string => {
      const v = (s || '').toLowerCase()
      if (v === 'received') return 'uploaded'
      if (v === 'completed') return 'processed'
      if (v === 'error') return 'failed'
      return v || 'uploaded'
    }
    const items = (rawItems as any[]).map((f: any) => ({
      id: f.id ?? f.ID ?? '',
      filename: f.filename ?? f.Filename ?? '',
      status: mapStatus(f.status ?? f.Status ?? ''),
      total_records: f.RecordCount ?? f.record_count ?? f.total_records ?? 0,
      processed_records: f.processed_records ?? f.ProcessedRecords ?? 0,
      failed_records: f.failed_records ?? f.FailedRecords ?? 0,
      created_at: f.created_at ?? f.uploaded_at ?? f.UploadedAt ?? f.CreatedAt ?? null,
      processed_at: f.processed_at ?? f.ProcessedAt ?? null,
      uploaded_by_user_name: f.uploaded_by_user_name ?? f.UploadedByUserName ?? null,
      operation_type: (f.operation_type ?? f.OperationType ?? 'payroll') === 'salary' ? 'payroll' : (f.operation_type ?? f.OperationType ?? 'payroll'),
    }))
    return {
      items,
      total: resp?.total ?? items.length,
      page: resp?.page ?? (params?.page ?? 1),
      page_size: resp?.page_size ?? (params?.page_size ?? items.length),
      total_pages: resp?.total_pages ?? 1,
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
  // Lista os comprovantes (salary_payments com status 'done') do arquivo CNAB.
  // Endpoint admin do salary_advance_api; o JWT da company tem acesso por
  // conta do default-allow do RoleBasedAuthorization.
  getReceipts(fileId: string) {
    return http.get(`/admin/cnab-files/${fileId}/get-receipt`)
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

// Funding Users API
export const fundingUsersAPI = {
  list(fundingId: string, params?: Record<string, any>) {
    return http.get(`/fundings/${fundingId}/users`, params)
  },
  get(fundingId: string, userId: string) {
    return http.get(`/fundings/${fundingId}/users/${userId}`)
  },
  create(fundingId: string, data: any) {
    return http.post(`/fundings/${fundingId}/users`, data)
  },
  update(fundingId: string, userId: string, data: any) {
    return http.put(`/fundings/${fundingId}/users/${userId}`, data)
  },
  delete(fundingId: string, userId: string) {
    return http.delete(`/fundings/${fundingId}/users/${userId}`)
  },
}

// Provider Users API
export const providerUsersAPI = {
  list(providerId: string, params?: Record<string, any>) {
    return http.get(`/providers/${providerId}/users`, params)
  },
  get(providerId: string, userId: string) {
    return http.get(`/providers/${providerId}/users/${userId}`)
  },
  create(providerId: string, data: any) {
    return http.post(`/providers/${providerId}/users`, data)
  },
  update(providerId: string, userId: string, data: any) {
    return http.put(`/providers/${providerId}/users/${userId}`, data)
  },
  delete(providerId: string, userId: string) {
    return http.delete(`/providers/${providerId}/users/${userId}`)
  },
}

// =============================================================================
// Corporate Partner API
// =============================================================================
// Endpoints reais: GET /corporate-partners/me, /me/companies, /me/advances.
// USE_PARTNER_MOCK fica disponível como switch caso precise voltar pra fixture
// durante demos sem backend; o padrão é consumir o backend real.
const USE_PARTNER_MOCK = false

const PARTNER_MOCK_ID = '00000000-0000-0000-0000-0000partnerid'
const PARTNER_MOCK_COMPANY_A = 'mock-company-aa-aa-aaaaaaaaaaaa'
const PARTNER_MOCK_COMPANY_B = 'mock-company-bb-bb-bbbbbbbbbbbb'

const mockPartnerMe: PartnerMe = {
  id: PARTNER_MOCK_ID,
  name: 'Sindicato dos Trabalhadores Demo',
  trade_name: 'STD Demo',
  cnpj: '12.345.678/0001-90',
  bns_id: 90210,
  is_active: true,
  account_number: '12345-6',
  account_agency: '0001',
  bank_code: '341',
  created_at: '2025-09-01T10:00:00.000Z',
  updated_at: '2025-12-15T18:30:00.000Z',
}

const mockPartnerCompanies: PartnerCompanySummary[] = [
  {
    company_id: PARTNER_MOCK_COMPANY_A,
    company_name: 'INNOVA Tecnologia LTDA',
    company_trade_name: 'INNOVA',
    company_cnpj: '11.111.111/0001-11',
    split_config_id: 'split-cfg-aaaa',
    partner_percentage: 25.0,
    validity_start: '2025-10-01T00:00:00.000Z',
    is_current: true,
  },
  {
    company_id: PARTNER_MOCK_COMPANY_B,
    company_name: 'Acme Indústria S.A.',
    company_trade_name: 'Acme',
    company_cnpj: '22.222.222/0001-22',
    split_config_id: 'split-cfg-bbbb',
    partner_percentage: 15.0,
    validity_start: '2025-11-15T00:00:00.000Z',
    is_current: true,
  },
]

function buildMockTransactions(): PartnerSplitTransaction[] {
  const now = Date.now()
  const day = 86_400_000
  const employees = [
    { id: 'emp-001', name: 'Ana Souza', cpf: '111.222.333-44' },
    { id: 'emp-002', name: 'Bruno Lima', cpf: '222.333.444-55' },
    { id: 'emp-003', name: 'Carla Mendes', cpf: '333.444.555-66' },
    { id: 'emp-004', name: 'Diego Rocha', cpf: '444.555.666-77' },
    { id: 'emp-005', name: 'Eduarda Silva', cpf: '555.666.777-88' },
    { id: 'emp-006', name: 'Felipe Castro', cpf: '666.777.888-99' },
  ]
  const statuses: AdvanceStatus[] = ['liquidado', 'pago', 'pago', 'liquidado', 'processando']
  const items: PartnerSplitTransaction[] = []
  for (let i = 0; i < 24; i++) {
    const company = i % 3 === 0 ? mockPartnerCompanies[1] : mockPartnerCompanies[0]
    const employee = employees[i % employees.length]
    const advanceAmount = 500 + ((i * 137) % 2000)
    const feeAmountCorporation = Math.round(advanceAmount * 0.08 * 100) / 100
    const partnerAmount = Math.round(feeAmountCorporation * (company.partner_percentage / 100) * 100) / 100
    const requestedAt = new Date(now - (i + 1) * day * 1.7)
    const paidAt = new Date(requestedAt.getTime() + 3600_000)
    const settledAt = i < 5 ? null : new Date(paidAt.getTime() + day * 25)
    const status = statuses[i % statuses.length]
    items.push({
      advance_id: `adv-${1000 + i}`,
      advance_number: 1000 + i,
      company_id: company.company_id,
      company_name: company.company_trade_name || company.company_name,
      employee_id: employee.id,
      employee_name: employee.name,
      employee_cpf: employee.cpf,
      advance_amount: advanceAmount,
      fee_amount_corporation: feeAmountCorporation,
      partner_percentage: company.partner_percentage,
      partner_amount: partnerAmount,
      partner_amount_paid: status === 'liquidado' ? partnerAmount : 0,
      status,
      requested_at: requestedAt.toISOString(),
      paid_at: paidAt.toISOString(),
      settled_at: settledAt ? settledAt.toISOString() : undefined,
      split_config_id: company.split_config_id,
    })
  }
  return items
}

const mockPartnerTransactions: PartnerSplitTransaction[] = buildMockTransactions()

function filterAndPaginateMock(
  params?: { page?: number; page_size?: number; company_id?: string; from?: string; to?: string; status?: string }
): PartnerStatementResponse {
  const page = Math.max(1, params?.page || 1)
  const pageSize = Math.max(1, params?.page_size || 20)
  const from = params?.from ? new Date(params.from).getTime() : null
  const to = params?.to ? new Date(params.to).getTime() : null

  const filtered = mockPartnerTransactions.filter((t) => {
    if (params?.company_id && t.company_id !== params.company_id) return false
    if (params?.status && t.status !== params.status) return false
    const ref = new Date(t.requested_at).getTime()
    if (from !== null && ref < from) return false
    if (to !== null && ref > to) return false
    return true
  })

  const total = filtered.length
  const totalPartnerAmount = filtered.reduce((acc, t) => acc + t.partner_amount, 0)
  const totalPartnerAmountPaid = filtered.reduce((acc, t) => acc + t.partner_amount_paid, 0)
  const summary: PartnerStatementSummary = {
    total_partner_amount: Math.round(totalPartnerAmount * 100) / 100,
    total_partner_amount_paid: Math.round(totalPartnerAmountPaid * 100) / 100,
    total_advances: total,
    average_partner_amount: total > 0 ? Math.round((totalPartnerAmount / total) * 100) / 100 : 0,
    average_partner_amount_paid: total > 0 ? Math.round((totalPartnerAmountPaid / total) * 100) / 100 : 0,
    period_from: params?.from,
    period_to: params?.to,
  }
  const start = (page - 1) * pageSize
  const items = filtered.slice(start, start + pageSize)
  return {
    items,
    summary,
    page,
    page_size: pageSize,
    total,
    total_pages: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export const partnerAPI = {
  async me(): Promise<PartnerMe> {
    if (USE_PARTNER_MOCK) return Promise.resolve(mockPartnerMe)
    return http.get<PartnerMe>('/corporate-partners/me')
  },
  async companies(): Promise<PartnerCompanySummary[]> {
    if (USE_PARTNER_MOCK) return Promise.resolve(mockPartnerCompanies)
    return http.get<PartnerCompanySummary[]>('/corporate-partners/me/companies')
  },
  async advances(params?: {
    page?: number
    page_size?: number
    company_id?: string
    from?: string
    to?: string
    status?: string
  }): Promise<PartnerStatementResponse> {
    if (USE_PARTNER_MOCK) return Promise.resolve(filterAndPaginateMock(params))
    return http.get<PartnerStatementResponse>('/corporate-partners/me/advances', params as any)
  },
}

// Login mock para o role CORPORATE_PARTNER enquanto o backend não suporta o
// fluxo de login dessa role. Constrói um JWT sintético (não assinado de verdade)
// com os claims que `buildUserFromToken` espera.
export function mockPartnerLogin(): { token: string; user: User } {
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    sub: 'partner-user-demo',
    id: 'partner-user-demo',
    name: 'Usuário Demo do Parceiro',
    email: 'partner@demo.com',
    role: 'corporate_partner',
    corporate_partner_id: PARTNER_MOCK_ID,
    iat: now,
    exp: now + 60 * 60 * 24 * 7,
  }
  const b64 = (obj: any) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const token = `${b64({ alg: 'none', typ: 'JWT' })}.${b64(payload)}.mock`
  const user: User = {
    id: payload.sub,
    name: payload.name,
    email: payload.email,
    role: 'CORPORATE_PARTNER',
    corporate_partner_id: PARTNER_MOCK_ID,
    tenant_id: PARTNER_MOCK_ID,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  return { token, user }
}
