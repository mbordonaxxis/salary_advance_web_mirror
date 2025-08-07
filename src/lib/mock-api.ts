import { mockAPI, mockUsers, mockDashboardStats, mockCompanies, mockAdvances, mockFundings, mockSalaryAdvances } from './mock-data'

// Dados iniciais dos funcionários
const initialEmployeesData = [
  {
    id: 'emp-1',
    name: 'Ana Silva',
    cpf: '123.456.789-01',
    email: 'ana.silva@techsolutions.com',
    phone: '(11) 9999-1111',
    monthly_salary: 5000,
    employment_status: 'active',
    hire_date: '2023-01-15',
    pix_key: 'ana.silva@techsolutions.com',
    bank_account: '12345-6',
    bank_agency: '1234',
    bank_code: '001',
    company_id: 'comp-1',
    created_at: '2023-01-15T00:00:00Z',
    updated_at: '2023-01-15T00:00:00Z'
  },
  {
    id: 'emp-2',
    name: 'Roberto Santos',
    cpf: '987.654.321-02',
    email: 'roberto.santos@techsolutions.com',
    phone: '(11) 9999-2222',
    monthly_salary: 7500,
    employment_status: 'active',
    hire_date: '2022-06-01',
    pix_key: '11999992222',
    bank_account: '67890-1',
    bank_agency: '5678',
    bank_code: '341',
    company_id: 'comp-1',
    created_at: '2022-06-01T00:00:00Z',
    updated_at: '2022-06-01T00:00:00Z'
  },
  {
    id: 'emp-3',
    name: 'Carla Oliveira',
    cpf: '456.789.123-03',
    email: 'carla.oliveira@techsolutions.com',
    phone: '(11) 9999-3333',
    monthly_salary: 6200,
    employment_status: 'active',
    hire_date: '2023-03-20',
    pix_key: '456.789.123-03',
    bank_account: '11111-2',
    bank_agency: '1111',
    bank_code: '237',
    company_id: 'comp-1',
    created_at: '2023-03-20T00:00:00Z',
    updated_at: '2023-03-20T00:00:00Z'
  }
]

// Função para carregar dados do localStorage
const loadEmployeesData = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('mockEmployeesData')
    return saved ? JSON.parse(saved) : initialEmployeesData
  }
  return initialEmployeesData
}

// Função para salvar dados no localStorage
const saveEmployeesData = (data: any[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('mockEmployeesData', JSON.stringify(data))
  }
}

// Criar uma cópia mutável dos mockEmployees com persistência
let mockEmployeesData = loadEmployeesData()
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
      // Buscar employee individual
      const employeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees\/([^\/]+)$/)
      if (employeeMatch) {
        const [, companyId, employeeId] = employeeMatch
        const employee = mockEmployeesData.find((emp: any) => emp.id === employeeId && emp.company_id === companyId)
        if (employee) {
          return { data: employee } as T
        } else {
          throw new Error(`Employee not found: ${employeeId}`)
        }
      }
      
      // Listar employees
      const companyIdMatch = endpoint.match(/\/companies\/([^\/]+)\/employees/)
      if (companyIdMatch) {
        const companyId = companyIdMatch[1]
        const employeesForCompany = mockEmployeesData.filter((emp: any) => emp.company_id === companyId)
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
      mockEmployeesData.push(newEmployee)
      saveEmployeesData(mockEmployeesData)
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
      const index = mockEmployeesData.findIndex((emp: any) => emp.id === employeeId && emp.company_id === companyId)
      if (index !== -1) {
        mockEmployeesData[index] = {
          ...mockEmployeesData[index],
          ...data,
          updated_at: new Date().toISOString()
        }
        saveEmployeesData(mockEmployeesData)
        return mockEmployeesData[index] as T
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
      const index = mockEmployeesData.findIndex((emp: any) => emp.id === employeeId && emp.company_id === companyId)
      if (index !== -1) {
        mockEmployeesData.splice(index, 1)
        saveEmployeesData(mockEmployeesData)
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