// Mock data
import { mockUsers, mockEmployees, mockCompanies, mockFundings, mockSalaryAdvances, mockCNABFiles, mockCNABRecords, mockFundingPerformance, mockFundingCompanies, mockMonthlyPerformance, mockInvestmentHistory, mockRiskAlerts } from './mock-data'
import type { Company } from '@/types'
import type { Funding } from '@/types'

// Utilidades de storage (protegidas para SSR)
const safeSetItem = (k: string, v: string) => {
  try { if (typeof window !== 'undefined' && window.localStorage) localStorage.setItem(k, v) } catch {}
}

// Funções para salvar dados mockados quando explicitamente chamadas
function persistMockEmployees(data: any) { safeSetItem('mockEmployees', JSON.stringify(data)) }
function persistMockCompanies(data: any) { safeSetItem('mockCompanies', JSON.stringify(data)) }
function persistMockFundings(data: any) { safeSetItem('mockFundings', JSON.stringify(data)) }

// Mock API client
export const mockAPI = {
  async get<T>(endpoint: string): Promise<T> {
    await new Promise(resolve => setTimeout(resolve, 100))

    if (endpoint === '/dashboard/stats') {
      return {
        total_employees: mockEmployees.length,
        total_advances: (mockSalaryAdvances as any[]).length,
        total_companies: mockCompanies.length,
        total_fundings: mockFundings.length
      } as T
    }

    if (endpoint === '/dashboard/charts') {
      return {
        monthly_advances: [
          { month: 'Jan', count: 12, amount: 45000 },
          { month: 'Fev', count: 15, amount: 52000 },
          { month: 'Mar', count: 18, amount: 61000 },
          { month: 'Abr', count: 22, amount: 78000 },
          { month: 'Mai', count: 25, amount: 89000 },
          { month: 'Jun', count: 28, amount: 95000 }
        ],
        department_distribution: [
          { department: 'TI', count: 45, percentage: 35 },
          { department: 'RH', count: 25, percentage: 19 },
          { department: 'Financeiro', count: 20, percentage: 15 },
          { department: 'Vendas', count: 30, percentage: 23 },
          { department: 'Marketing', count: 10, percentage: 8 }
        ],
        peak_hours: [
          { hour: '08:00', requests: 5 },
          { hour: '09:00', requests: 12 },
          { hour: '10:00', requests: 18 },
          { hour: '11:00', requests: 15 },
          { hour: '12:00', requests: 8 },
          { hour: '13:00', requests: 10 },
          { hour: '14:00', requests: 14 },
          { hour: '15:00', requests: 16 },
          { hour: '16:00', requests: 12 },
          { hour: '17:00', requests: 8 }
        ]
      } as T
    }

    const employeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees\/([^\/]+)$/)
    if (employeeMatch) {
      const [, companyId, employeeId] = employeeMatch
      const employee = (mockEmployees as any[]).find((emp: any) => emp.id === employeeId && emp.company_id === companyId)
      if (employee) {
        return { data: employee } as T
      } else {
        throw new Error(`Employee not found: ${employeeId}`)
      }
    }

    const employeesMatch = endpoint.match(/\/companies\/([^\/]+)\/employees$/)
    if (employeesMatch) {
      const [, companyId] = employeesMatch
      const companyEmployees = (mockEmployees as any[]).filter((emp: any) => emp.company_id === companyId)
      return { data: companyEmployees } as T
    }

    if (endpoint === '/companies') {
      return { data: mockCompanies } as T
    }

    const companyMatch = endpoint.match(/\/companies\/([^\/]+)$/)
    if (companyMatch) {
      const [, companyId] = companyMatch
      const company = (mockCompanies as any[]).find((comp: any) => comp.id === companyId)
      if (company) {
        return { data: company } as T
      } else {
        throw new Error(`Company not found: ${companyId}`)
      }
    }

    if (endpoint === '/advances') {
      return { data: mockSalaryAdvances } as T
    }

    if (endpoint === '/fundings') {
      return { data: mockFundings } as T
    }

    const fundingMatch = endpoint.match(/\/fundings\/([^\/]+)$/)
    if (fundingMatch) {
      const [, fundingId] = fundingMatch
      const funding = (mockFundings as any[]).find((fund: any) => fund.id === fundingId)
      if (funding) {
        return { data: funding } as T
      } else {
        throw new Error(`Funding not found: ${fundingId}`)
      }
    }

    throw new Error(`Endpoint not found: ${endpoint}`)
  },

  async post<T>(endpoint: string, data: any): Promise<T> {
    await new Promise(resolve => setTimeout(resolve, 200))

    if (endpoint.match(/^\/companies\/[^\/]+\/employees$/)) {
      const companyId = endpoint.split('/')[2]
      const newEmployee = {
        ...data,
        company_id: companyId,
        id: `emp-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      ;(mockEmployees as any[]).push(newEmployee)
      persistMockEmployees(mockEmployees)
      return newEmployee as T
    }

    if (endpoint === '/companies') {
      const newCompany = {
        ...data,
        id: `comp-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      ;(mockCompanies as any[]).push(newCompany)
      persistMockCompanies(mockCompanies)
      return newCompany as T
    }

    if (endpoint === '/fundings') {
      const newFunding = {
        ...data,
        id: `fund-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      ;(mockFundings as any[]).push(newFunding)
      persistMockFundings(mockFundings)
      return newFunding as T
    }

    if (endpoint === '/auth/login') {
      const { email } = data
      const user = Object.values(mockUsers as any).find((u: any) => u.email === email)
      if (user) {
        return {
          user: { ...user, password: undefined },
          token: 'mock-jwt-token'
        } as T
      } else {
        throw new Error('Invalid credentials')
      }
    }

    throw new Error(`Endpoint not found: ${endpoint}`)
  },

  async put<T>(endpoint: string, data: any): Promise<T> {
    await new Promise(resolve => setTimeout(resolve, 200))

    const employeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees\/([^\/]+)$/)
    if (employeeMatch) {
      const [, companyId, employeeId] = employeeMatch
      const arr = mockEmployees as any[]
      const index = arr.findIndex((emp: any) => emp.id === employeeId && emp.company_id === companyId)
      if (index !== -1) {
        arr[index] = {
          ...arr[index],
          ...data,
          updated_at: new Date().toISOString()
        }
        persistMockEmployees(mockEmployees)
        return arr[index] as T
      } else {
        throw new Error(`Employee not found: ${employeeId}`)
      }
    }

    const companyMatch = endpoint.match(/^\/companies\/([^\/]+)$/)
    if (companyMatch) {
      const [, companyId] = companyMatch
      const arr = mockCompanies as any[]
      const index = arr.findIndex((c: any) => c.id === companyId)
      if (index !== -1) {
        arr[index] = {
          ...arr[index],
          ...data,
          updated_at: new Date().toISOString(),
        }
        persistMockCompanies(mockCompanies)
        return arr[index] as T
      } else {
        throw new Error(`Company not found: ${companyId}`)
      }
    }

    const fundingMatch = endpoint.match(/^\/fundings\/([^\/]+)$/)
    if (fundingMatch) {
      const [, fundingId] = fundingMatch
      const arr = mockFundings as any[]
      const index = arr.findIndex((f: any) => f.id === fundingId)
      if (index !== -1) {
        arr[index] = {
          ...arr[index],
          ...data,
          updated_at: new Date().toISOString(),
        } as any
        persistMockFundings(mockFundings)
        return arr[index] as T
      } else {
        throw new Error(`Funding not found: ${fundingId}`)
      }
    }

    throw new Error(`Endpoint not found: ${endpoint}`)
  },

  async delete<T>(endpoint: string): Promise<T> {
    await new Promise(resolve => setTimeout(resolve, 200))

    const employeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees\/([^\/]+)$/)
    if (employeeMatch) {
      const [, companyId, employeeId] = employeeMatch
      const arr = mockEmployees as any[]
      const index = arr.findIndex((emp: any) => emp.id === employeeId && emp.company_id === companyId)
      if (index !== -1) {
        arr.splice(index, 1)
        persistMockEmployees(mockEmployees)
        return { success: true } as T
      } else {
        throw new Error(`Employee not found: ${employeeId}`)
      }
    }

    const companyMatch = endpoint.match(/^\/companies\/([^\/]+)$/)
    if (companyMatch) {
      const [, companyId] = companyMatch
      const arr = mockCompanies as any[]
      const index = arr.findIndex((c: any) => c.id === companyId)
      if (index !== -1) {
        arr.splice(index, 1)
        persistMockCompanies(mockCompanies)
        return { success: true } as T
      } else {
        throw new Error(`Company not found: ${companyId}`)
      }
    }

    const fundingMatch = endpoint.match(/^\/fundings\/([^\/]+)$/)
    if (fundingMatch) {
      const [, fundingId] = fundingMatch
      const arr = mockFundings as any[]
      const index = arr.findIndex((f: any) => f.id === fundingId)
      if (index !== -1) {
        arr.splice(index, 1)
        persistMockFundings(mockFundings)
        return { success: true } as T
      } else {
        throw new Error(`Funding not found: ${fundingId}`)
      }
    }

    throw new Error(`Endpoint not found: ${endpoint}`)
  }
}

// API clients específicos
export const employeesAPI = {
  async list(companyId: string) {
    return mockAPI.get(`/companies/${companyId}/employees`)
  },
  async get(companyId: string, employeeId: string) {
    return mockAPI.get(`/companies/${companyId}/employees/${employeeId}`)
  },
  async create(companyId: string, data: any) {
    return mockAPI.post(`/companies/${companyId}/employees`, data)
  },
  async update(companyId: string, employeeId: string, data: any) {
    return mockAPI.put(`/companies/${companyId}/employees/${employeeId}`, data)
  },
  async delete(companyId: string, employeeId: string) {
    return mockAPI.delete(`/companies/${companyId}/employees/${employeeId}`)
  }
}

export const companiesAPI = {
  async list() {
    return mockAPI.get('/companies')
  },
  async get(companyId: string): Promise<Company> {
    return mockAPI.get(`/companies/${companyId}`) as any
  },
  async create(data: any): Promise<Company> {
    return mockAPI.post('/companies', data) as any
  },
  async update(companyId: string, data: any): Promise<Company> {
    return mockAPI.put(`/companies/${companyId}`, data) as any
  },
  async updateProviderCommission(companyId: string, data: { provider_id: string; provider_commission_percentage: number }): Promise<Company> {
    return mockAPI.put(`/companies/${companyId}/provider-commission`, data) as any
  },
  async delete(companyId: string) {
    return mockAPI.delete(`/companies/${companyId}`)
  },
  async createBnsAccount(companyId: string) {
    return mockAPI.post(`/companies/${companyId}/create-bns-account`, {}) as any
  },
}

export const advancesAPI = {
  async list(params?: Record<string, any>) {
    return { data: [...(mockSalaryAdvances as any[])], total: (mockSalaryAdvances as any[]).length } as any
  },
  async listGlobal(params?: Record<string, any>) {
    return { data: [...(mockSalaryAdvances as any[])], total: (mockSalaryAdvances as any[]).length } as any
  },
  async get(id: string) {
    const arr = mockSalaryAdvances as any[]
    const adv = arr.find((a: any) => a.id === id)
    if (!adv) throw new Error('Advance not found')
    return adv as any
  },
  async approve(id: string, notes?: string) {
    const arr = mockSalaryAdvances as any[]
    const idx = arr.findIndex((a: any) => a.id === id)
    if (idx === -1) throw new Error('Advance not found')
    arr[idx] = { ...arr[idx], status: 'processando', notes: notes ?? '' } as any
    return arr[idx] as any
  },
  async reject(id: string, reason: string) {
    const arr = mockSalaryAdvances as any[]
    const idx = arr.findIndex((a: any) => a.id === id)
    if (idx === -1) throw new Error('Advance not found')
    arr[idx] = { ...arr[idx], status: 'falha', failure_reason: reason ?? '' } as any
    return arr[idx] as any
  },
  async getStats(params?: any) {
    const arr = mockSalaryAdvances as any[]
    const total = arr.length
    const totalAmount = arr.reduce((sum: number, a: any) => sum + (Number(a.amount) || 0), 0)
    const pago = arr.filter((a: any) => a.status === 'pago').length
    const approvalRate = total > 0 ? (pago / total) * 100 : 0
    const solicitado = arr.filter((a: any) => a.status === 'solicitado').length
    const totalFees = arr.reduce((sum: number, a: any) => sum + ((Number(a.fee_amount_funding)||0) + (Number(a.fee_amount_company)||0) + (Number(a.fee_amount_corporation)||0)), 0)
    return { total, total_amount: totalAmount, average_amount: total > 0 ? totalAmount / total : 0, approval_rate: approvalRate, pending: solicitado, total_fees: totalFees } as any
  },
  async getCompanyStats() {
    return this.getStats()
  },
  async getGlobalStats() {
    return this.getStats()
  },
}

export const fundingsAPI = {
  async list() {
    return mockAPI.get('/fundings')
  },
  async get(fundingId: string): Promise<Funding> {
    return mockAPI.get(`/fundings/${fundingId}`) as any
  },
  async create(data: any): Promise<Funding> {
    return mockAPI.post('/fundings', data) as any
  },
  async update(fundingId: string, data: any): Promise<Funding> {
    return mockAPI.put(`/fundings/${fundingId}`, data) as any
  },
  async delete(fundingId: string) {
    return mockAPI.delete(`/fundings/${fundingId}`)
  },
  async createBnsAccount(fundingId: string) {
    return mockAPI.post(`/fundings/${fundingId}/create-bns-account`, {}) as any
  },
}

export const dashboardAPI = {
  async getStats() {
    return mockAPI.get('/dashboard/stats')
  },
  async getCharts() {
    return mockAPI.get('/dashboard/charts')
  }
}

export const authAPI = {
  async login(email: string, password: string) {
    return mockAPI.post('/auth/login', { email, password })
  }
}

export const fundingService = {
  getPerformance: () => ({ ...mockFundingPerformance }),
  getCompanies: (params?: any) => ({ data: mockFundingCompanies, total: mockFundingCompanies.length, page: params?.page || 1, pageSize: params?.pageSize || 10 }),
  getMonthlyPerformance: () => ([ ...mockMonthlyPerformance ]),
  getInvestmentHistory: () => ([ ...mockInvestmentHistory ]),
  getRiskAlerts: (params?: any) => ([ ...mockRiskAlerts ]),
  resolveAlert: (alertId: string) => ({ success: true }),
}

export const cnabAPI = {
  upload: (file: File, operationType: 'payroll' | 'bill_payment') => ({ id: `cnab-${Date.now()}`, filename: file?.name || 'upload.txt', operation_type: operationType, status: 'processing', total_records: 0, processed_records: 0, failed_records: 0, created_at: new Date().toISOString() } as any),
  list: () => ({ data: mockCNABFiles, total: mockCNABFiles.length } as any),
  get: (id: string) => {
    const f = (mockCNABFiles as any[]).find((x: any) => x.id === id)
    if (!f) throw new Error('CNAB file not found')
    return f as any
  },
  getRecords: (fileId: string) => ({ data: (mockCNABRecords as any[]).filter((r: any) => r.file_id === fileId), total: (mockCNABRecords as any[]).length } as any),
  reprocess: (id: string) => ({ success: true } as any),
  download: (id: string) => ({ url: `/download/${id}` } as any),
}

export const fundingUsersAPI = {
  list: (fundingId: string, params?: Record<string, any>) => ({ Users: Object.values(mockUsers), Total: Object.keys(mockUsers).length }),
  get: (fundingId: string, userId: string) => Object.values(mockUsers).find(u => u.id === userId) || Object.values(mockUsers)[0],
  create: (fundingId: string, data: any) => ({ id: `user-${Date.now()}`, ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }),
  update: (fundingId: string, userId: string, data: any) => ({ id: userId, ...data, updated_at: new Date().toISOString() }),
  delete: (fundingId: string, userId: string) => ({ success: true }),
}

export const providersAPI = {
  list: (params?: Record<string, any>) => ({ data: [], total: 0 }),
  get: (providerId: string) => ({} as any),
  create: (data: any) => ({ id: `provider-${Date.now()}`, ...data } as any),
  update: (providerId: string, data: any) => ({ id: providerId, ...data } as any),
  delete: (providerId: string) => ({ success: true }),
  getCompanies: (providerId: string) => ({ data: [], total: 0 }),
  createBnsAccount: (providerId: string) => ({ message: 'Solicitação de criação de conta BNS enviada com sucesso!' } as any),
}

export const providerUsersAPI = {
  list: (providerId: string, params?: Record<string, any>) => ({ users: [], items: [], total: 0, page: 1, limit: 10 }),
  get: (providerId: string, userId: string) => ({} as any),
  create: (providerId: string, data: any) => ({ id: `user-${Date.now()}`, ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }),
  update: (providerId: string, userId: string, data: any) => ({ id: userId, ...data, updated_at: new Date().toISOString() }),
  delete: (providerId: string, userId: string) => ({ success: true }),
}