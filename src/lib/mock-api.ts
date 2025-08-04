import { mockAPI, mockUsers, mockDashboardStats, mockCompanies, mockEmployees, mockAdvances, mockFundings, mockSalaryAdvances } from './mock-data'
import { User } from '@/types'

// Mock API client to replace real API
export class MockAPIClient {
  private delay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms))
  
  async get<T = any>(endpoint: string, params?: Record<string, any>): Promise<T> {
    await this.delay()
    console.log(`🔍 Mock API GET: ${endpoint}`, params)
    
    // Dashboard endpoints
    if (endpoint === '/dashboard') {
      const user = this.getCurrentUser()
      if (user) {
        return mockDashboardStats[user.role as keyof typeof mockDashboardStats] as T
      }
    }
    
    if (endpoint === '/dashboard/stats') {
      const user = this.getCurrentUser()
      if (user) {
        return mockDashboardStats[user.role as keyof typeof mockDashboardStats] as T
      }
    }
    
    // Companies endpoints
    if (endpoint.startsWith('/companies') && !endpoint.includes('/employees')) {
      if (endpoint === '/companies') {
        return mockAPI.companies.list(params) as T
      }
      
      const companyIdMatch = endpoint.match(/\/companies\/([^\/]+)$/)
      if (companyIdMatch) {
        return mockAPI.companies.get(companyIdMatch[1]) as T
      }
    }
    
    // Employees endpoints
    if (endpoint.includes('/employees')) {
      const companyIdMatch = endpoint.match(/\/companies\/([^\/]+)\/employees/)
      if (companyIdMatch) {
        const companyId = companyIdMatch[1]
        const employeesForCompany = mockEmployees.filter(emp => emp.company_id === companyId)
        return {
          data: employeesForCompany,
          total: employeesForCompany.length,
          page: params?.page || 1,
          pageSize: params?.page_size || 10
        } as T
      }
    }
    
    // Fundings endpoints
    if (endpoint.startsWith('/fundings')) {
      if (endpoint === '/fundings') {
        return mockAPI.fundings.list(params) as T
      }
      
      const fundingIdMatch = endpoint.match(/\/fundings\/([^\/]+)$/)
      if (fundingIdMatch) {
        return mockAPI.fundings.get(fundingIdMatch[1]) as T
      }
    }
    
    // Advances endpoints
    if (endpoint.includes('/advances')) {
      return mockAPI.advances.list(params) as T
    }
    
    throw new Error(`Mock API: Endpoint not found: ${endpoint}`)
  }
  
  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    await this.delay()
    console.log(`🔍 Mock API POST: ${endpoint}`, data)
    
    // Auth endpoints
    if (endpoint === '/auth/login') {
      return mockAPI.login(data.email, data.password) as T
    }
    
    if (endpoint === '/auth/logout') {
      return { success: true } as T
    }
    
    // Companies endpoints
    if (endpoint === '/companies') {
      return mockAPI.companies.create(data) as T
    }
    
    // Fundings endpoints  
    if (endpoint === '/fundings') {
      return mockAPI.fundings.create(data) as T
    }
    
    // Employees endpoints
    const companyEmployeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees$/)
    if (companyEmployeeMatch) {
      const companyId = companyEmployeeMatch[1]
      const newEmployee = {
        ...data,
        id: `emp-${Date.now()}`,
        company_id: companyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      mockEmployees.push(newEmployee)
      return newEmployee as T
    }
    
    throw new Error(`Mock API: POST Endpoint not found: ${endpoint}`)
  }
  
  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    await this.delay()
    console.log(`🔍 Mock API PUT: ${endpoint}`, data)
    
    // Companies endpoints
    const companyIdMatch = endpoint.match(/\/companies\/([^\/]+)$/)
    if (companyIdMatch) {
      return mockAPI.companies.update(companyIdMatch[1], data) as T
    }
    
    // Fundings endpoints
    const fundingIdMatch = endpoint.match(/\/fundings\/([^\/]+)$/)
    if (fundingIdMatch) {
      return mockAPI.fundings.update(fundingIdMatch[1], data) as T
    }
    
    // Employees endpoints
    const employeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees\/([^\/]+)$/)
    if (employeeMatch) {
      const [, companyId, employeeId] = employeeMatch
      const index = mockEmployees.findIndex(emp => emp.id === employeeId && emp.company_id === companyId)
      if (index !== -1) {
        mockEmployees[index] = {
          ...mockEmployees[index],
          ...data,
          updated_at: new Date().toISOString()
        }
        return mockEmployees[index] as T
      }
    }
    
    throw new Error(`Mock API: PUT Endpoint not found: ${endpoint}`)
  }
  
  async delete<T = any>(endpoint: string): Promise<T> {
    await this.delay()
    console.log(`🔍 Mock API DELETE: ${endpoint}`)
    
    // Companies endpoints
    const companyIdMatch = endpoint.match(/\/companies\/([^\/]+)$/)
    if (companyIdMatch) {
      return mockAPI.companies.delete(companyIdMatch[1]) as T
    }
    
    // Fundings endpoints
    const fundingIdMatch = endpoint.match(/\/fundings\/([^\/]+)$/)
    if (fundingIdMatch) {
      return mockAPI.fundings.delete(fundingIdMatch[1]) as T
    }
    
    // Employees endpoints  
    const employeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees\/([^\/]+)$/)
    if (employeeMatch) {
      const [, companyId, employeeId] = employeeMatch
      const index = mockEmployees.findIndex(emp => emp.id === employeeId && emp.company_id === companyId)
      if (index !== -1) {
        mockEmployees.splice(index, 1)
        return { success: true } as T
      }
    }
    
    throw new Error(`Mock API: DELETE Endpoint not found: ${endpoint}`)
  }
  
  async upload<T = any>(endpoint: string, file: File, additionalData?: Record<string, any>): Promise<T> {
    await this.delay(1000)
    console.log(`🔍 Mock API UPLOAD: ${endpoint}`, file.name)
    
    if (endpoint.includes('/cnab')) {
      return mockAPI.cnab.upload(file, additionalData?.operation_type || 'payroll') as T
    }
    
    throw new Error(`Mock API: UPLOAD Endpoint not found: ${endpoint}`)
  }
  
  private getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  }
}

// Create mock API client instance
export const mockApiClient = new MockAPIClient()

// Mock Auth API
export const mockAuthAPI = {
  login: (credentials: { email: string; password: string }) =>
    mockApiClient.post('/auth/login', credentials),
  
  logout: () => mockApiClient.post('/auth/logout'),
  
  me: () => {
    const user = mockApiClient['getCurrentUser']()
    if (!user) throw new Error('Not authenticated')
    return Promise.resolve({ data: user })
  },
  
  forgotPassword: (email: string) =>
    Promise.resolve({ message: 'Email de recuperação enviado' }),
  
  resetPassword: (token: string, password: string) =>
    Promise.resolve({ message: 'Senha alterada com sucesso' }),
}

// Mock Companies API
export const mockCompaniesAPI = {
  list: (params?: { page?: number; page_size?: number }) =>
    mockApiClient.get('/companies', params),
  
  get: (id: string) =>
    mockApiClient.get(`/companies/${id}`),
  
  create: (data: any) =>
    mockApiClient.post('/companies', data),
  
  update: (id: string, data: any) =>
    mockApiClient.put(`/companies/${id}`, data),
  
  delete: (id: string) =>
    mockApiClient.delete(`/companies/${id}`),
}

// Mock Fundings API
export const mockFundingsAPI = {
  list: (params?: { page?: number; page_size?: number }) =>
    mockApiClient.get('/fundings', params),
  
  get: (id: string) =>
    mockApiClient.get(`/fundings/${id}`),
  
  create: (data: any) =>
    mockApiClient.post('/fundings', data),
  
  update: (id: string, data: any) =>
    mockApiClient.put(`/fundings/${id}`, data),
  
  delete: (id: string) =>
    mockApiClient.delete(`/fundings/${id}`),
}

// Mock Employees API
export const mockEmployeesAPI = {
  list: (companyId: string, params?: { page?: number; page_size?: number }) =>
    mockApiClient.get(`/companies/${companyId}/employees`, params),
  
  get: (companyId: string, employeeId: string) =>
    mockApiClient.get(`/companies/${companyId}/employees/${employeeId}`),
  
  create: (companyId: string, data: any) =>
    mockApiClient.post(`/companies/${companyId}/employees`, data),
  
  update: (companyId: string, employeeId: string, data: any) =>
    mockApiClient.put(`/companies/${companyId}/employees/${employeeId}`, data),
  
  delete: (companyId: string, employeeId: string) =>
    mockApiClient.delete(`/companies/${companyId}/employees/${employeeId}`),
}

// Mock Dashboard API
export const mockDashboardAPI = {
  get: (params?: { company_id?: string; funding_id?: string; date_range?: string }) =>
    mockApiClient.get('/dashboard', params),
  
  getStats: (params?: any) => 
    mockApiClient.get('/dashboard/stats', params),
  
  getCharts: (params?: any) => 
    mockApiClient.get('/dashboard/charts', params),
}

export default mockApiClient