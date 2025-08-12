// Mock data
import { mockUsers, mockEmployees, mockCompanies, mockAdvances, mockFundings, mockSalaryAdvances, mockAPI as legacyMockAPI } from './mock-data'

// Inicializar dados mutáveis para simular persistência
const mockEmployeesData = [...mockEmployees]
const mockCompaniesData = [...mockCompanies]
const mockFundingsData = [...mockFundings]

// Função para salvar dados no localStorage
const saveEmployeesData = () => {
  try {
    localStorage.setItem('mockEmployees', JSON.stringify(mockEmployeesData))
  } catch (error) {
    console.warn('Erro ao salvar dados no localStorage:', error)
  }
}
const saveCompaniesData = () => {
  try {
    localStorage.setItem('mockCompanies', JSON.stringify(mockCompaniesData))
  } catch (error) {
    console.warn('Erro ao salvar companies no localStorage:', error)
  }
}
const saveFundingsData = () => {
  try {
    localStorage.setItem('mockFundings', JSON.stringify(mockFundingsData))
  } catch (error) {
    console.warn('Erro ao salvar fundings no localStorage:', error)
  }
}

// Função para carregar dados do localStorage
const loadEmployeesData = () => {
  try {
    const saved = localStorage.getItem('mockEmployees')
    if (saved) {
      const parsed = JSON.parse(saved)
      mockEmployeesData.length = 0
      mockEmployeesData.push(...parsed)
    }
  } catch (error) {
    console.warn('Erro ao carregar dados do localStorage:', error)
  }
}
const loadCompaniesData = () => {
  try {
    const saved = localStorage.getItem('mockCompanies')
    if (saved) {
      const parsed = JSON.parse(saved)
      mockCompaniesData.length = 0
      mockCompaniesData.push(...parsed)
    }
  } catch (error) {
    console.warn('Erro ao carregar companies do localStorage:', error)
  }
}
const loadFundingsData = () => {
  try {
    const saved = localStorage.getItem('mockFundings')
    if (saved) {
      const parsed = JSON.parse(saved)
      mockFundingsData.length = 0
      mockFundingsData.push(...parsed)
    }
  } catch (error) {
    console.warn('Erro ao carregar fundings do localStorage:', error)
  }
}

// Carregar dados salvos na inicialização
loadEmployeesData()
loadCompaniesData()
loadFundingsData()

// Mock API client
export const mockAPI = {
  async get<T>(endpoint: string): Promise<T> {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 100))

    // Dashboard stats
    if (endpoint === '/dashboard/stats') {
      return {
        total_employees: mockEmployeesData.length,
        total_advances: mockSalaryAdvances.length,
        total_companies: mockCompaniesData.length,
        total_fundings: mockFundingsData.length
      } as T
    }

    // Dashboard charts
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
    const employeesMatch = endpoint.match(/\/companies\/([^\/]+)\/employees$/)
    if (employeesMatch) {
      const [, companyId] = employeesMatch
      const companyEmployees = mockEmployeesData.filter((emp: any) => emp.company_id === companyId)
      return { data: companyEmployees } as T
    }

    // Listar companies
    if (endpoint === '/companies') {
      return { data: mockCompaniesData } as T
    }

    // Buscar company individual
    const companyMatch = endpoint.match(/\/companies\/([^\/]+)$/)
    if (companyMatch) {
      const [, companyId] = companyMatch
      const company = mockCompaniesData.find((comp: any) => comp.id === companyId)
      if (company) {
        return { data: company } as T
      } else {
        throw new Error(`Company not found: ${companyId}`)
      }
    }

    // Listar advances
    if (endpoint === '/advances') {
      return { data: mockSalaryAdvances } as T
    }

    // Listar fundings
    if (endpoint === '/fundings') {
      return { data: mockFundingsData } as T
    }

    // Buscar funding individual
    const fundingMatch = endpoint.match(/\/fundings\/([^\/]+)$/)
    if (fundingMatch) {
      const [, fundingId] = fundingMatch
      const funding = mockFundingsData.find((fund: any) => fund.id === fundingId)
      if (funding) {
        return { data: funding } as T
      } else {
        throw new Error(`Funding not found: ${fundingId}`)
      }
    }

    throw new Error(`Endpoint not found: ${endpoint}`)
  },

  async post<T>(endpoint: string, data: any): Promise<T> {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 200))

    // Criar employee
    if (endpoint.match(/^\/companies\/[^\/]+\/employees$/)) {
      const companyId = endpoint.split('/')[2]
      const newEmployee = {
        ...data,
        company_id: companyId,
        id: `emp-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      mockEmployeesData.push(newEmployee)
      saveEmployeesData()
      return newEmployee as T
    }

    // Criar company
    if (endpoint === '/companies') {
      const newCompany = {
        ...data,
        id: `comp-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      mockCompaniesData.push(newCompany)
      saveCompaniesData()
      return newCompany as T
    }

    // Criar funding
    if (endpoint === '/fundings') {
      const newFunding = {
        ...data,
        id: `fund-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      mockFundingsData.push(newFunding)
      saveFundingsData()
      return newFunding as T
    }

    // Login
    if (endpoint === '/auth/login') {
      const { email } = data
      const user = Object.values(mockUsers).find((u: any) => u.email === email)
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
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 200))

    // Atualizar employee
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
        saveEmployeesData()
        return mockEmployeesData[index] as T
      } else {
        throw new Error(`Employee not found: ${employeeId}`)
      }
    }

    // Atualizar company
    const companyMatch = endpoint.match(/^\/companies\/([^\/]+)$/)
    if (companyMatch) {
      const [, companyId] = companyMatch
      const index = mockCompaniesData.findIndex((c: any) => c.id === companyId)
      if (index !== -1) {
        mockCompaniesData[index] = {
          ...mockCompaniesData[index],
          ...data,
          updated_at: new Date().toISOString(),
        }
        saveCompaniesData()
        return mockCompaniesData[index] as T
      } else {
        throw new Error(`Company not found: ${companyId}`)
      }
    }

    // Atualizar funding
    const fundingMatch = endpoint.match(/^\/fundings\/([^\/]+)$/)
    if (fundingMatch) {
      const [, fundingId] = fundingMatch
      const index = mockFundingsData.findIndex((f: any) => f.id === fundingId)
      if (index !== -1) {
        mockFundingsData[index] = {
          ...mockFundingsData[index],
          ...data,
          updated_at: new Date().toISOString(),
        }
        saveFundingsData()
        return mockFundingsData[index] as T
      } else {
        throw new Error(`Funding not found: ${fundingId}`)
      }
    }

    throw new Error(`Endpoint not found: ${endpoint}`)
  },

  async delete<T>(endpoint: string): Promise<T> {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 200))

    // Deletar employee
    const employeeMatch = endpoint.match(/\/companies\/([^\/]+)\/employees\/([^\/]+)$/)
    if (employeeMatch) {
      const [, companyId, employeeId] = employeeMatch
      const index = mockEmployeesData.findIndex((emp: any) => emp.id === employeeId && emp.company_id === companyId)
      if (index !== -1) {
        mockEmployeesData.splice(index, 1)
        saveEmployeesData()
        return { success: true } as T
      } else {
        throw new Error(`Employee not found: ${employeeId}`)
      }
    }

    // Deletar company
    const companyMatch = endpoint.match(/^\/companies\/([^\/]+)$/)
    if (companyMatch) {
      const [, companyId] = companyMatch
      const index = mockCompaniesData.findIndex((c: any) => c.id === companyId)
      if (index !== -1) {
        mockCompaniesData.splice(index, 1)
        saveCompaniesData()
        return { success: true } as T
      } else {
        throw new Error(`Company not found: ${companyId}`)
      }
    }

    // Deletar funding
    const fundingMatch = endpoint.match(/^\/fundings\/([^\/]+)$/)
    if (fundingMatch) {
      const [, fundingId] = fundingMatch
      const index = mockFundingsData.findIndex((f: any) => f.id === fundingId)
      if (index !== -1) {
        mockFundingsData.splice(index, 1)
        saveFundingsData()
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
  async get(companyId: string) {
    return mockAPI.get(`/companies/${companyId}`)
  },
  async create(data: any) {
    return mockAPI.post('/companies', data)
  },
  async update(companyId: string, data: any) {
    return mockAPI.put(`/companies/${companyId}`, data)
  },
  async delete(companyId: string) {
    return mockAPI.delete(`/companies/${companyId}`)
  },
}

export const advancesAPI = {
  async list(params?: Record<string, any>) {
    return mockAPI.get('/advances')
  },
  async get(id: string) {
    return (legacyMockAPI.advances.get(id) as any)
  },
  async approve(id: string, notes?: string) {
    return (legacyMockAPI.advances.approve(id, notes) as any)
  },
  async reject(id: string, reason: string) {
    return (legacyMockAPI.advances.reject(id, reason) as any)
  },
  async getStats(params?: any) {
    return (legacyMockAPI.advances.getStats(params) as any)
  },
}

export const fundingsAPI = {
  async list() {
    return mockAPI.get('/fundings')
  },
  async get(fundingId: string) {
    return mockAPI.get(`/fundings/${fundingId}`)
  },
  async create(data: any) {
    return mockAPI.post('/fundings', data)
  },
  async update(fundingId: string, data: any) {
    return mockAPI.put(`/fundings/${fundingId}`, data)
  },
  async delete(fundingId: string) {
    return mockAPI.delete(`/fundings/${fundingId}`)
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

// Serviços adicionais usados em páginas específicas (delegam para mock-data)
export const fundingService = {
  getPerformance: () => legacyMockAPI.funding.getPerformance(),
  getCompanies: (params?: any) => legacyMockAPI.funding.getCompanies(params),
  getMonthlyPerformance: () => legacyMockAPI.funding.getMonthlyPerformance(),
  getInvestmentHistory: () => legacyMockAPI.funding.getInvestmentHistory(),
  getRiskAlerts: (params?: any) => legacyMockAPI.funding.getRiskAlerts(params),
  resolveAlert: (alertId: string) => legacyMockAPI.funding.resolveAlert(alertId),
}

export const cnabAPI = {
  upload: (file: File, operationType: 'payroll' | 'bill_payment') => legacyMockAPI.cnab.upload(file, operationType),
  list: () => legacyMockAPI.cnab.list(),
  get: (id: string) => legacyMockAPI.cnab.get(id),
  getRecords: (fileId: string) => legacyMockAPI.cnab.getRecords(fileId),
  reprocess: (id: string) => legacyMockAPI.cnab.reprocess(id),
  download: (id: string) => legacyMockAPI.cnab.download(id),
}