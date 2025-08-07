import { User, Company, Employee, SalaryAdvance, DashboardStats, Funding } from '@/types'

// Mock Users for testing
export const mockUsers: Record<string, User> = {
  admin: {
    id: '1',
    name: 'João Silva',
    email: 'admin@axxispay.com',
    role: 'ADMIN',
    avatar: undefined,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  company: {
    id: '2',
    name: 'Maria Santos',
    email: 'maria@empresa.com',
    role: 'COMPANY',
    company_id: 'comp-1',
    tenant_id: 'comp-1',
    avatar: undefined,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  funding: {
    id: '3',
    name: 'Carlos Oliveira',
    email: 'carlos@funding.com',
    role: 'FUNDING',
    funding_id: 'fund-1',
    tenant_id: 'fund-1',
    avatar: undefined,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
}

// Mock Dashboard Stats
export const mockDashboardStats: Record<string, DashboardStats> = {
  ADMIN: {
    total_companies: 127,
    active_advances: 1250,
    total_volume: 2400000,
    approval_rate: 94.2,
    monthly_volume: 890000,
    pending_advances: 45
  },
  COMPANY: {
    total_employees: 234,
    active_advances: 12,
    total_volume: 45200,
    approval_rate: 96.8,
    monthly_volume: 45200,
    pending_advances: 3
  },
  FUNDING: {
    total_companies: 15,
    active_advances: 89,
    total_volume: 156000,
    approval_rate: 92.5,
    monthly_volume: 156000,
    pending_advances: 8
  }
}

// Mock Companies - Expanded dataset
export const mockCompanies: Company[] = [
  {
    id: 'comp-1',
    name: 'Tech Solutions Ltda',
    cnpj: '12.345.678/0001-90',
    email: 'contato@techsolutions.com',
    phone: '(11) 9999-9999',
    address: 'Rua das Flores, 123',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '01234-567',
    advance_percentage: 40,
    fee_percentage: 2.5,
    payroll_day: 5,
    status: 'active',
    tenant_id: 'tenant-comp-1',
    company_code: 'TECH001',
    responsible_name: 'Maria Santos',
    responsible_email: 'maria@techsolutions.com',
    responsible_phone: '(11) 8888-8888',
    responsible_role: 'Gerente Financeiro',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'comp-2',
    name: 'Inovação Digital S.A.',
    cnpj: '98.765.432/0001-10',
    email: 'contato@inovacaodigital.com',
    phone: '(11) 7777-7777',
    address: 'Av. Paulista, 1000',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '01310-100',
    advance_percentage: 35,
    fee_percentage: 3.0,
    payroll_day: 10,
    status: 'active',
    tenant_id: 'tenant-comp-2',
    company_code: 'INOV001',
    responsible_name: 'Pedro Costa',
    responsible_email: 'pedro@inovacaodigital.com',
    responsible_phone: '(11) 6666-6666',
    responsible_role: 'Diretor Financeiro',
    created_at: '2024-01-15T00:00:00Z',
    updated_at: '2024-01-15T00:00:00Z'
  },
  {
    id: 'comp-3',
    name: 'StartupXYZ Tecnologia',
    cnpj: '11.222.333/0001-44',
    email: 'contato@startupxyz.com',
    phone: '(11) 5555-5555',
    address: 'Rua dos Empreendedores, 500',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '04567-890',
    advance_percentage: 45,
    fee_percentage: 2.8,
    payroll_day: 15,
    status: 'active',
    tenant_id: 'tenant-comp-3',
    company_code: 'START001',
    responsible_name: 'Ana Silva',
    responsible_email: 'ana@startupxyz.com',
    responsible_phone: '(11) 4444-4444',
    responsible_role: 'CEO',
    created_at: '2024-02-01T00:00:00Z',
    updated_at: '2024-02-01T00:00:00Z'
  },
  {
    id: 'comp-4',
    name: 'Consultoria ABC Ltda',
    cnpj: '33.444.555/0001-66',
    email: 'admin@consultoriaabc.com',
    phone: '(11) 3333-3333',
    address: 'Av. Faria Lima, 2000',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '01451-000',
    advance_percentage: 30,
    fee_percentage: 3.5,
    payroll_day: 20,
    status: 'inactive',
    tenant_id: 'tenant-comp-4',
    company_code: 'CONS001',
    responsible_name: 'Roberto Lima',
    responsible_email: 'roberto@consultoriaabc.com',
    responsible_phone: '(11) 2222-2222',
    responsible_role: 'Sócio Diretor',
    created_at: '2024-01-20T00:00:00Z',
    updated_at: '2024-03-15T00:00:00Z'
  },
  {
    id: 'comp-5',
    name: 'Empresa Beta Comércio',
    cnpj: '55.666.777/0001-88',
    email: 'financeiro@empresabeta.com',
    phone: '(21) 9999-8888',
    address: 'Rua do Comércio, 150',
    city: 'Rio de Janeiro',
    state: 'RJ',
    zip_code: '20040-020',
    advance_percentage: 38,
    fee_percentage: 2.7,
    payroll_day: 25,
    status: 'active',
    tenant_id: 'tenant-comp-5',
    company_code: 'BETA001',
    responsible_name: 'Fernanda Oliveira',
    responsible_email: 'fernanda@empresabeta.com',
    responsible_phone: '(21) 7777-6666',
    responsible_role: 'Gerente Administrativo',
    created_at: '2024-02-10T00:00:00Z',
    updated_at: '2024-02-10T00:00:00Z'
  },
  {
    id: 'comp-6',
    name: 'Indústria Gamma Ltda',
    cnpj: '77.888.999/0001-00',
    email: 'rh@industriagamma.com',
    phone: '(11) 1111-2222',
    address: 'Rua Industrial, 300',
    city: 'São Bernardo do Campo',
    state: 'SP',
    zip_code: '09750-000',
    advance_percentage: 42,
    fee_percentage: 2.9,
    payroll_day: 30,
    status: 'active',
    tenant_id: 'tenant-comp-6',
    company_code: 'GAMMA001',
    responsible_name: 'José Santos',
    responsible_email: 'jose@industriagamma.com',
    responsible_phone: '(11) 9999-1111',
    responsible_role: 'Diretor de RH',
    created_at: '2024-01-25T00:00:00Z',
    updated_at: '2024-01-25T00:00:00Z'
  },
  {
    id: 'comp-7',
    name: 'Serviços Delta ME',
    cnpj: '99.000.111/0001-22',
    email: 'contato@servicosdelta.com',
    phone: '(31) 8888-7777',
    address: 'Av. dos Serviços, 750',
    city: 'Belo Horizonte',
    state: 'MG',
    zip_code: '30112-000',
    advance_percentage: 25,
    fee_percentage: 4.0,
    payroll_day: 5,
    status: 'inactive',
    tenant_id: 'tenant-comp-7',
    company_code: 'DELTA001',
    responsible_name: 'Carla Mendes',
    responsible_email: 'carla@servicosdelta.com',
    responsible_phone: '(31) 6666-5555',
    responsible_role: 'Proprietária',
    created_at: '2024-03-01T00:00:00Z',
    updated_at: '2024-03-20T00:00:00Z'
  },
  {
    id: 'comp-8',
    name: 'TechCorp Soluções',
    cnpj: '22.333.444/0001-55',
    email: 'admin@techcorp.com.br',
    phone: '(47) 7777-8888',
    address: 'Rua da Tecnologia, 100',
    city: 'Florianópolis',
    state: 'SC',
    zip_code: '88010-000',
    advance_percentage: 50,
    fee_percentage: 2.2,
    payroll_day: 15,
    status: 'active',
    tenant_id: 'tenant-comp-8',
    company_code: 'TCORP001',
    responsible_name: 'Ricardo Alves',
    responsible_email: 'ricardo@techcorp.com.br',
    responsible_phone: '(47) 5555-4444',
    responsible_role: 'CTO',
    created_at: '2024-02-20T00:00:00Z',
    updated_at: '2024-02-20T00:00:00Z'
  }
]

// Mock Fundings
export const mockFundings: Funding[] = [
  {
    id: 'fund-1',
    name: 'Capital Invest Funding',
    code: 'CAPINV001',
    advance_fee: 3.5,
    status: 'active',
    contact_email: 'contato@capitalinvest.com',
    contact_phone: '(11) 3333-4444',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    bns_funding_id: 1001
  },
  {
    id: 'fund-2',
    name: 'Fintech Solutions S.A.',
    code: 'FINTECH002',
    advance_fee: 2.8,
    status: 'active',
    contact_email: 'admin@fintechsolutions.com.br',
    contact_phone: '(11) 5555-6666',
    created_at: '2024-01-15T00:00:00Z',
    updated_at: '2024-01-15T00:00:00Z',
    bns_funding_id: 1002
  },
  {
    id: 'fund-3',
    name: 'Smart Credit Ltda',
    code: 'SMART003',
    advance_fee: 4.2,
    status: 'active',
    contact_email: 'operacoes@smartcredit.com',
    contact_phone: '(21) 7777-8888',
    created_at: '2024-02-01T00:00:00Z',
    updated_at: '2024-02-01T00:00:00Z',
    bns_funding_id: 1003
  },
  {
    id: 'fund-4',
    name: 'Digital Finance Corp',
    code: 'DIGFIN004',
    advance_fee: 3.1,
    status: 'inactive',
    contact_email: 'contato@digitalfinance.com',
    contact_phone: '(47) 9999-0000',
    created_at: '2024-01-20T00:00:00Z',
    updated_at: '2024-03-10T00:00:00Z',
    bns_funding_id: 1004
  },
  {
    id: 'fund-5',
    name: 'Advance Pro Funding',
    code: 'ADVPRO005',
    advance_fee: 2.5,
    status: 'active',
    contact_email: 'suporte@advancepro.com.br',
    contact_phone: '(31) 4444-5555',
    created_at: '2024-02-15T00:00:00Z',
    updated_at: '2024-02-15T00:00:00Z',
    bns_funding_id: 1005
  },
  {
    id: 'fund-6',
    name: 'Quick Cash Partners',
    code: 'QUICK006',
    advance_fee: 3.8,
    status: 'active',
    contact_email: 'parceria@quickcash.com',
    contact_phone: '(85) 2222-3333',
    created_at: '2024-01-30T00:00:00Z',
    updated_at: '2024-01-30T00:00:00Z',
    bns_funding_id: 1006
  }
]

// Mock Employees
export const mockEmployees: Employee[] = [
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
  },
  {
    id: 'emp-4',
    name: 'João Pereira',
    cpf: '789.123.456-04',
    email: 'joao.pereira@inovacaodigital.com',
    phone: '(11) 9999-4444',
    monthly_salary: 8500,
    employment_status: 'active',
    hire_date: '2021-11-10',
    pix_key: 'joao.pereira@inovacaodigital.com',
    bank_account: '22222-3',
    bank_agency: '2222',
    bank_code: '104',
    company_id: 'comp-2',
    created_at: '2021-11-10T00:00:00Z',
    updated_at: '2021-11-10T00:00:00Z'
  },
  {
    id: 'emp-5',
    name: 'Marina Costa',
    cpf: '321.654.987-05',
    email: 'marina.costa@inovacaodigital.com',
    phone: '(11) 9999-5555',
    monthly_salary: 4800,
    employment_status: 'active',
    hire_date: '2023-08-15',
    pix_key: '11999955555',
    bank_account: '33333-4',
    bank_agency: '3333',
    bank_code: '033',
    company_id: 'comp-2',
    created_at: '2023-08-15T00:00:00Z',
    updated_at: '2023-08-15T00:00:00Z'
  },
  {
    id: 'emp-6',
    name: 'Felipe Rodrigues',
    cpf: '654.321.789-06',
    email: 'felipe.rodrigues@startupxyz.com',
    phone: '(11) 9999-6666',
    monthly_salary: 9200,
    employment_status: 'inactive',
    hire_date: '2020-05-01',
    pix_key: 'felipe.rodrigues@startupxyz.com',
    bank_account: '44444-5',
    bank_agency: '4444',
    bank_code: '001',
    company_id: 'comp-3',
    created_at: '2020-05-01T00:00:00Z',
    updated_at: '2024-01-10T00:00:00Z'
  },
  {
    id: 'emp-7',
    name: 'Luciana Ferreira',
    cpf: '147.258.369-07',
    email: 'luciana.ferreira@techsolutions.com',
    phone: '(11) 9999-7777',
    monthly_salary: 5800,
    employment_status: 'active',
    hire_date: '2023-07-01',
    pix_key: '147.258.369-07',
    bank_account: '55555-6',
    bank_agency: '5555',
    bank_code: '341',
    company_id: 'comp-1',
    created_at: '2023-07-01T00:00:00Z',
    updated_at: '2023-07-01T00:00:00Z'
  },
  {
    id: 'emp-8',
    name: 'Carlos Mendes',
    cpf: '258.369.147-08',
    email: 'carlos.mendes@inovacaodigital.com',
    phone: '(11) 9999-8888',
    monthly_salary: 7200,
    employment_status: 'terminated',
    hire_date: '2019-02-15',
    pix_key: '11999988888',
    bank_account: '66666-7',
    bank_agency: '6666',
    bank_code: '237',
    company_id: 'comp-2',
    created_at: '2019-02-15T00:00:00Z',
    updated_at: '2023-12-20T00:00:00Z'
  }
]

// Mock Salary Advances
export const mockAdvances: SalaryAdvance[] = [
  {
    id: 'adv-1',
    employee_id: 'emp-1',
    company_id: 'comp-1',
    funding_id: 'fund-1',
    amount: 1500,
    fee_amount_funding: 45,
    fee_amount_company: 30,
    fee_amount_corporation: 15,
    total_amount: 1590,
    status: 'approved',
    requested_at: '2024-01-20T10:00:00Z',
    paid_at: '2024-01-20T14:30:00Z',
    due_date: '2024-02-20T00:00:00Z',
    employee_name: 'João Silva',
    employee_cpf: '123.456.789-01',
    monthly_salary: 5000,
    advance_percentage: 30
  },
  {
    id: 'adv-2',
    employee_id: 'emp-2',
    company_id: 'comp-1',
    funding_id: 'fund-1',
    amount: 2000,
    fee_amount_funding: 60,
    fee_amount_company: 40,
    fee_amount_corporation: 20,
    total_amount: 2120,
    status: 'pending',
    requested_at: '2024-01-22T09:15:00Z',
    due_date: '2024-02-22T00:00:00Z',
    employee_name: 'Maria Santos',
    employee_cpf: '987.654.321-00',
    monthly_salary: 6000,
    advance_percentage: 33
  }
]

// Mock CNAB data
export const mockCNABFiles = [
  {
    id: 'cnab-1',
    filename: 'folha_pagamento_janeiro_2024.txt',
    operation_type: 'payroll' as const,
    status: 'processed' as const,
    total_records: 150,
    processed_records: 148,
    failed_records: 2,
    created_at: '2024-01-15T10:30:00Z',
    processed_at: '2024-01-15T10:32:45Z',
    errors: [
      {
        line: 45,
        field: 'cpf',
        message: 'CPF inválido: 123.456.789-00',
        severity: 'error' as const
      },
      {
        line: 87,
        field: 'salary',
        message: 'Valor do salário muito baixo',
        severity: 'warning' as const
      }
    ]
  },
  {
    id: 'cnab-2',
    filename: 'pagamento_contas_dezembro_2023.txt',
    operation_type: 'bill_payment' as const,
    status: 'processing' as const,
    total_records: 75,
    processed_records: 45,
    failed_records: 0,
    created_at: '2024-01-10T14:20:00Z'
  },
  {
    id: 'cnab-3',
    filename: 'folha_pagamento_dezembro_2023.txt',
    operation_type: 'payroll' as const,
    status: 'failed' as const,
    total_records: 200,
    processed_records: 0,
    failed_records: 200,
    created_at: '2024-01-05T09:15:00Z',
    errors: [
      {
        line: 1,
        field: 'header',
        message: 'Formato de arquivo inválido',
        severity: 'error' as const
      }
    ]
  }
]

export const mockCNABRecords = [
  {
    id: 'record-1',
    file_id: 'cnab-1',
    line_number: 1,
    record_type: 'employee',
    data: {
      name: 'João Silva',
      cpf: '123.456.789-01',
      salary: 5000.00,
      bank_account: '12345-6',
      bank_agency: '1234'
    },
    status: 'processed' as const
  },
  {
    id: 'record-2',
    file_id: 'cnab-1',
    line_number: 2,
    record_type: 'employee',
    data: {
      name: 'Maria Santos',
      cpf: '987.654.321-09',
      salary: 4500.00,
      bank_account: '54321-9',
      bank_agency: '4321'
    },
    status: 'processed' as const
  }
]

// Mock Funding Performance Data
export const mockFundingPerformance = {
  totalInvested: 5000000.00, // R$ 5M investido
  totalReturned: 5250000.00, // R$ 5.25M retornado
  roi: 5.0, // 5% ROI
  activeAdvances: 156,
  completedAdvances: 1244,
  defaultRate: 2.3, // 2.3% inadimplência
  monthlyReturn: 87500.00, // R$ 87.5k retorno mensal
  projectedAnnualReturn: 1050000.00, // R$ 1.05M projetado anual
}

// Mock Funding Companies (empresas que o funding financia)
export const mockFundingCompanies = [
  {
    id: 'comp-1',
    name: 'TechCorp Ltda',
    cnpj: '12.345.678/0001-90',
    totalAdvances: 45,
    totalAmount: 125000.00,
    averageTicket: 2777.78,
    defaultRate: 1.2,
    roi: 6.2,
    status: 'active' as const,
    riskLevel: 'low' as const,
    lastAdvance: '2024-01-22T14:20:00Z'
  },
  {
    id: 'comp-3',
    name: 'Inovação Digital S.A.',
    cnpj: '98.765.432/0001-10',
    totalAdvances: 32,
    totalAmount: 89600.00,
    averageTicket: 2800.00,
    defaultRate: 3.1,
    roi: 4.8,
    status: 'active' as const,
    riskLevel: 'medium' as const,
    lastAdvance: '2024-01-21T11:15:00Z'
  },
  {
    id: 'comp-4',
    name: 'StartupXYZ',
    cnpj: '11.222.333/0001-44',
    totalAdvances: 18,
    totalAmount: 54000.00,
    averageTicket: 3000.00,
    defaultRate: 5.6,
    roi: 3.2,
    status: 'warning' as const,
    riskLevel: 'high' as const,
    lastAdvance: '2024-01-20T16:30:00Z'
  }
]

// Mock Funding Investment History
export const mockInvestmentHistory = [
  {
    id: 'inv-1',
    date: '2024-01-01T00:00:00Z',
    amount: 1000000.00,
    type: 'initial_investment' as const,
    description: 'Aporte inicial para financiamento de adiantamentos',
    status: 'completed' as const
  },
  {
    id: 'inv-2',
    date: '2024-01-15T00:00:00Z',
    amount: 2000000.00,
    type: 'additional_investment' as const,
    description: 'Aporte adicional - expansão do portfólio',
    status: 'completed' as const
  },
  {
    id: 'inv-3',
    date: '2024-02-01T00:00:00Z',
    amount: 1500000.00,
    type: 'reinvestment' as const,
    description: 'Reinvestimento dos retornos obtidos',
    status: 'pending' as const
  }
]

// Mock Funding Risk Alerts
export const mockRiskAlerts = [
  {
    id: 'alert-1',
    type: 'high_default_rate' as const,
    severity: 'high' as const,
    company_id: 'comp-4',
    company_name: 'StartupXYZ',
    message: 'Taxa de inadimplência acima de 5% (5.6%)',
    created_at: '2024-01-22T09:00:00Z',
    status: 'active' as const
  },
  {
    id: 'alert-2',
    type: 'unusual_pattern' as const,
    severity: 'medium' as const,
    company_id: 'comp-3',
    company_name: 'Inovação Digital S.A.',
    message: 'Aumento de 40% no volume de adiantamentos nos últimos 7 dias',
    created_at: '2024-01-21T15:30:00Z',
    status: 'active' as const
  },
  {
    id: 'alert-3',
    type: 'payment_delay' as const,
    severity: 'low' as const,
    company_id: 'comp-1',
    company_name: 'TechCorp Ltda',
    message: '3 adiantamentos com atraso de pagamento superior a 5 dias',
    created_at: '2024-01-20T11:45:00Z',
    status: 'resolved' as const
  }
]

// Mock Monthly Performance Data for Charts
export const mockMonthlyPerformance = [
  { month: 'Jan', invested: 1000000, returned: 1050000, advances: 89, roi: 5.0 },
  { month: 'Fev', invested: 1200000, returned: 1260000, advances: 102, roi: 5.0 },
  { month: 'Mar', invested: 1100000, returned: 1155000, advances: 95, roi: 5.0 },
  { month: 'Abr', invested: 1300000, returned: 1365000, advances: 118, roi: 5.0 },
  { month: 'Mai', invested: 1150000, returned: 1207500, advances: 104, roi: 5.0 },
  { month: 'Jun', invested: 1250000, returned: 1312500, advances: 112, roi: 5.0 }
]

// Mock Salary Advances
export const mockSalaryAdvances = [
  {
    id: 'adv-1',
    employee_id: 'emp-1',
    company_id: 'comp-1',
    funding_id: 'fund-1',
    amount: 1500.00,
    fee_amount_funding: 45.00,    // 3% do funding
    fee_amount_company: 15.00,    // 1% da empresa
    fee_amount_corporation: 7.50, // 0.5% da corporação
    total_amount: 1567.50,        // amount + todas as taxas
    status: 'approved' as const,
    requested_at: '2024-01-20T09:15:00Z',
    approved_at: '2024-01-20T10:30:00Z',
    paid_at: '2024-01-20T14:45:00Z',
    due_date: '2024-02-20T00:00:00Z',
    payroll_deduction_date: '2024-02-25T00:00:00Z',
    employee_name: 'Ana Silva',
    employee_cpf: '123.456.789-01',
    monthly_salary: 5000.00,
    advance_percentage: 30.0,
    notes: 'Adiantamento para emergência médica'
  },
  {
    id: 'adv-2',
    employee_id: 'emp-2',
    company_id: 'comp-1',
    funding_id: 'fund-2',
    amount: 2000.00,
    fee_amount_funding: 80.00,
    fee_amount_company: 20.00,
    fee_amount_corporation: 10.00,
    total_amount: 2110.00,
    status: 'pending' as const,
    requested_at: '2024-01-22T14:20:00Z',
    due_date: '2024-02-22T00:00:00Z',
    payroll_deduction_date: '2024-02-25T00:00:00Z',
    employee_name: 'Roberto Santos',
    employee_cpf: '987.654.321-02',
    monthly_salary: 7500.00,
    advance_percentage: 26.7,
    notes: 'Adiantamento para reforma da casa'
  },
  {
    id: 'adv-3',
    employee_id: 'emp-3',
    company_id: 'comp-1',
    funding_id: 'fund-1',
    amount: 1800.00,
    fee_amount_funding: 54.00,
    fee_amount_company: 18.00,
    fee_amount_corporation: 9.00,
    total_amount: 1881.00,
    status: 'completed' as const,
    requested_at: '2024-01-18T11:30:00Z',
    approved_at: '2024-01-18T15:45:00Z',
    paid_at: '2024-01-19T09:15:00Z',
    settled_at: '2024-01-25T16:30:00Z',
    due_date: '2024-02-18T00:00:00Z',
    payroll_deduction_date: '2024-01-25T00:00:00Z',
    employee_name: 'Carla Oliveira',
    employee_cpf: '456.789.123-03',
    monthly_salary: 6200.00,
    advance_percentage: 29.0,
    notes: 'Adiantamento para viagem de trabalho'
  },
  {
    id: 'adv-4',
    employee_id: 'emp-4',
    company_id: 'comp-1',
    funding_id: 'fund-3',
    amount: 1200.00,
    fee_amount_funding: 36.00,
    fee_amount_company: 12.00,
    fee_amount_corporation: 6.00,
    total_amount: 1254.00,
    status: 'rejected' as const,
    requested_at: '2024-01-21T16:45:00Z',
    rejected_at: '2024-01-22T09:30:00Z',
    due_date: '2024-02-21T00:00:00Z',
    employee_name: 'Diego Ferreira',
    employee_cpf: '789.123.456-04',
    monthly_salary: 4800.00,
    advance_percentage: 25.0,
    rejection_reason: 'Limite mensal excedido',
    notes: 'Adiantamento para pagamento de dívidas'
  },
  {
    id: 'adv-5',
    employee_id: 'emp-5',
    company_id: 'comp-1',
    funding_id: 'fund-2',
    amount: 2500.00,
    fee_amount_funding: 100.00,
    fee_amount_company: 25.00,
    fee_amount_corporation: 12.50,
    total_amount: 2637.50,
    status: 'failed' as const,
    requested_at: '2024-01-19T13:20:00Z',
    approved_at: '2024-01-19T17:15:00Z',
    failed_at: '2024-01-20T11:30:00Z',
    due_date: '2024-02-19T00:00:00Z',
    employee_name: 'Elena Costa',
    employee_cpf: '321.654.987-05',
    monthly_salary: 8500.00,
    advance_percentage: 29.4,
    failure_reason: 'Dados bancários inválidos',
    notes: 'Adiantamento para investimento pessoal'
  },
  {
    id: 'adv-6',
    employee_id: 'emp-6',
    company_id: 'comp-2',
    funding_id: 'fund-1',
    amount: 1000.00,
    fee_amount_funding: 30.00,
    fee_amount_company: 10.00,
    fee_amount_corporation: 5.00,
    total_amount: 1045.00,
    status: 'processing' as const,
    requested_at: '2024-01-23T08:45:00Z',
    approved_at: '2024-01-23T12:20:00Z',
    due_date: '2024-02-23T00:00:00Z',
    payroll_deduction_date: '2024-02-28T00:00:00Z',
    employee_name: 'Fernando Lima',
    employee_cpf: '654.321.987-06',
    monthly_salary: 4500.00,
    advance_percentage: 22.2,
    notes: 'Adiantamento para emergência familiar'
  },
  {
    id: 'adv-7',
    employee_id: 'emp-1',
    company_id: 'comp-1',
    funding_id: 'fund-1',
    amount: 800.00,
    fee_amount_funding: 24.00,
    fee_amount_company: 8.00,
    fee_amount_corporation: 4.00,
    total_amount: 836.00,
    status: 'completed' as const,
    requested_at: '2024-01-10T11:30:00Z',
    approved_at: '2024-01-10T15:45:00Z',
    paid_at: '2024-01-11T09:15:00Z',
    settled_at: '2024-01-17T16:30:00Z',
    due_date: '2024-02-10T00:00:00Z',
    payroll_deduction_date: '2024-01-17T00:00:00Z',
    employee_name: 'Ana Silva',
    employee_cpf: '123.456.789-01',
    monthly_salary: 5000.00,
    advance_percentage: 16.0,
    notes: 'Adiantamento para pagamento de contas'
  },
  {
    id: 'adv-8',
    employee_id: 'emp-2',
    company_id: 'comp-1',
    funding_id: 'fund-2',
    amount: 1200.00,
    fee_amount_funding: 48.00,
    fee_amount_company: 12.00,
    fee_amount_corporation: 6.00,
    total_amount: 1266.00,
    status: 'completed' as const,
    requested_at: '2024-01-05T14:20:00Z',
    approved_at: '2024-01-05T18:30:00Z',
    paid_at: '2024-01-06T10:45:00Z',
    settled_at: '2024-01-12T14:20:00Z',
    due_date: '2024-02-05T00:00:00Z',
    payroll_deduction_date: '2024-01-12T00:00:00Z',
    employee_name: 'Roberto Santos',
    employee_cpf: '987.654.321-02',
    monthly_salary: 7500.00,
    advance_percentage: 16.0,
    notes: 'Adiantamento para compra de eletrodomésticos'
  },
  {
    id: 'adv-9',
    employee_id: 'emp-3',
    company_id: 'comp-1',
    funding_id: 'fund-1',
    amount: 900.00,
    fee_amount_funding: 27.00,
    fee_amount_company: 9.00,
    fee_amount_corporation: 4.50,
    total_amount: 940.50,
    status: 'pending' as const,
    requested_at: '2024-01-25T09:15:00Z',
    due_date: '2024-02-25T00:00:00Z',
    payroll_deduction_date: '2024-02-25T00:00:00Z',
    employee_name: 'Carla Oliveira',
    employee_cpf: '456.789.123-03',
    monthly_salary: 6200.00,
    advance_percentage: 14.5,
    notes: 'Adiantamento para curso de especialização'
  },
  {
    id: 'adv-10',
    employee_id: 'emp-7',
    company_id: 'comp-1',
    funding_id: 'fund-2',
    amount: 1100.00,
    fee_amount_funding: 44.00,
    fee_amount_company: 11.00,
    fee_amount_corporation: 5.50,
    total_amount: 1160.50,
    status: 'approved' as const,
    requested_at: '2024-01-24T16:30:00Z',
    approved_at: '2024-01-25T10:15:00Z',
    due_date: '2024-02-24T00:00:00Z',
    payroll_deduction_date: '2024-02-25T00:00:00Z',
    employee_name: 'Luciana Ferreira',
    employee_cpf: '147.258.369-07',
    monthly_salary: 5800.00,
    advance_percentage: 19.0,
    notes: 'Adiantamento para tratamento médico'
  },
  {
    id: 'adv-11',
    employee_id: 'emp-1',
    company_id: 'comp-1',
    funding_id: 'fund-1',
    amount: 2500.00,
    fee_amount_funding: 75.00,
    fee_amount_company: 25.00,
    fee_amount_corporation: 12.50,
    total_amount: 2612.50,
    status: 'rejected' as const,
    requested_at: '2024-01-15T13:45:00Z',
    rejected_at: '2024-01-16T09:30:00Z',
    due_date: '2024-02-15T00:00:00Z',
    employee_name: 'Ana Silva',
    employee_cpf: '123.456.789-01',
    monthly_salary: 5000.00,
    advance_percentage: 50.0,
    rejection_reason: 'Valor excede o limite permitido (máximo 40% do salário)',
    notes: 'Adiantamento para reforma da casa'
  },
  {
    id: 'adv-12',
    employee_id: 'emp-2',
    company_id: 'comp-1',
    funding_id: 'fund-2',
    amount: 3000.00,
    fee_amount_funding: 120.00,
    fee_amount_company: 30.00,
    fee_amount_corporation: 15.00,
    total_amount: 3165.00,
    status: 'rejected' as const,
    requested_at: '2024-01-12T10:20:00Z',
    rejected_at: '2024-01-13T14:15:00Z',
    due_date: '2024-02-12T00:00:00Z',
    employee_name: 'Roberto Santos',
    employee_cpf: '987.654.321-02',
    monthly_salary: 7500.00,
    advance_percentage: 40.0,
    rejection_reason: 'Limite mensal de adiantamentos excedido',
    notes: 'Adiantamento para compra de veículo'
  }
]

// Mock Recent Activity
export const mockRecentActivity = [
  {
    id: '1',
    type: 'advance_approved',
    description: 'Adiantamento aprovado para Ana Silva',
    amount: 1500,
    timestamp: '2024-01-22T14:30:00Z',
    user: 'Sistema'
  },
  {
    id: '2',
    type: 'employee_added',
    description: 'Novo funcionário cadastrado: Roberto Santos',
    timestamp: '2024-01-22T10:15:00Z',
    user: 'Maria Santos'
  },
  {
    id: '3',
    type: 'cnab_uploaded',
    description: 'Arquivo CNAB processado com sucesso',
    timestamp: '2024-01-22T08:45:00Z',
    user: 'Sistema'
  },
  {
    id: '4',
    type: 'advance_requested',
    description: 'Novo adiantamento solicitado por Roberto Santos',
    amount: 2000,
    timestamp: '2024-01-22T09:15:00Z',
    user: 'Roberto Santos'
  },
  {
    id: '5',
    type: 'payment_processed',
    description: 'Pagamento processado para Tech Solutions Ltda',
    amount: 45000,
    timestamp: '2024-01-22T07:30:00Z',
    user: 'Sistema'
  }
]

// Mock Chart Data
export const mockChartData = {
  monthlyVolume: {
    labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    datasets: [{
      label: 'Volume Mensal',
      data: [650000, 720000, 680000, 890000, 950000, 1100000],
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 2,
      fill: true
    }]
  },
  advancesByStatus: {
    labels: ['Aprovados', 'Pendentes', 'Rejeitados'],
    datasets: [{
      data: [85, 10, 5],
      backgroundColor: [
        'rgb(34, 197, 94)',
        'rgb(245, 158, 11)',
        'rgb(239, 68, 68)'
      ]
    }]
  },
  topCompanies: [
    { name: 'Tech Solutions Ltda', volume: 245000, percentage: 28 },
    { name: 'Inovação Digital S.A.', volume: 189000, percentage: 22 },
    { name: 'StartupXYZ', volume: 156000, percentage: 18 },
    { name: 'Consultoria ABC', volume: 134000, percentage: 15 },
    { name: 'Empresa Beta', volume: 98000, percentage: 11 }
  ]
}

// Mock Login Function
export const mockLogin = async (email: string, password: string): Promise<User> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Simple mock authentication
  if (email === 'admin@axxispay.com' && password === 'admin123') {
    return mockUsers.admin
  }
  
  if (email === 'maria@empresa.com' && password === 'company123') {
    return mockUsers.company
  }
  
  if (email === 'carlos@funding.com' && password === 'funding123') {
    return mockUsers.funding
  }
  
  throw new Error('Credenciais inválidas')
}

// Mock API Functions
export const mockAPI = {
  login: mockLogin,
  getDashboardStats: (role: string) => mockDashboardStats[role as keyof typeof mockDashboardStats],
  getCompanies: () => mockCompanies,
  getEmployees: () => mockEmployees,
  getAdvances: () => mockAdvances,
  getRecentActivity: () => mockRecentActivity,
  getChartData: () => mockChartData,
  
  // Companies CRUD
  companies: {
    list: async (params?: any) => {
      await new Promise(resolve => setTimeout(resolve, 500))
      let filtered = [...mockCompanies]
      
      if (params?.search) {
        const search = params.search.toLowerCase()
        filtered = filtered.filter(company => 
          company.name.toLowerCase().includes(search) ||
          company.cnpj.includes(search) ||
          company.email.toLowerCase().includes(search) ||
          company.city.toLowerCase().includes(search)
        )
      }
      
      if (params?.status) {
        filtered = filtered.filter(company => company.status === params.status)
      }
      
      if (params?.state) {
        filtered = filtered.filter(company => company.state === params.state)
      }
      
      return {
        data: filtered,
        total: filtered.length,
        page: params?.page || 1,
        pageSize: params?.pageSize || 10
      }
    },
    
    get: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 300))
      const company = mockCompanies.find(c => c.id === id)
      if (!company) throw new Error('Company not found')
      return company
    },
    
    create: async (data: Partial<Company>) => {
      await new Promise(resolve => setTimeout(resolve, 800))
      const newCompany: Company = {
        ...data as Company,
        id: `comp-${Date.now()}`,
        tenant_id: `tenant-comp-${Date.now()}`,
        company_code: `${data.name?.substring(0, 4).toUpperCase()}${String(Date.now()).slice(-3)}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      mockCompanies.push(newCompany)
      return newCompany
    },
    
    update: async (id: string, data: Partial<Company>) => {
      await new Promise(resolve => setTimeout(resolve, 600))
      const index = mockCompanies.findIndex(c => c.id === id)
      if (index === -1) throw new Error('Company not found')
      
      mockCompanies[index] = {
        ...mockCompanies[index],
        ...data,
        updated_at: new Date().toISOString()
      }
      return mockCompanies[index]
    },
    
    delete: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 400))
      const index = mockCompanies.findIndex(c => c.id === id)
      if (index === -1) throw new Error('Company not found')
      
      mockCompanies.splice(index, 1)
      return { success: true }
    }
  },

  // Fundings CRUD
  fundings: {
    list: async (params?: any) => {
      await new Promise(resolve => setTimeout(resolve, 500))
      let filtered = [...mockFundings]
      
      if (params?.search) {
        const search = params.search.toLowerCase()
        filtered = filtered.filter(funding => 
          funding.name.toLowerCase().includes(search) ||
          funding.code.toLowerCase().includes(search) ||
          funding.contact_email.toLowerCase().includes(search)
        )
      }
      
      if (params?.status) {
        filtered = filtered.filter(funding => funding.status === params.status)
      }
      
      return {
        data: filtered,
        total: filtered.length,
        page: params?.page || 1,
        pageSize: params?.pageSize || 10
      }
    },
    
    get: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 300))
      const funding = mockFundings.find(f => f.id === id)
      if (!funding) throw new Error('Funding not found')
      return funding
    },
    
    create: async (data: Partial<Funding>) => {
      await new Promise(resolve => setTimeout(resolve, 800))
      const newFunding: Funding = {
        ...data as Funding,
        id: `fund-${Date.now()}`,
        code: `${data.name?.substring(0, 4).toUpperCase()}${String(Date.now()).slice(-3)}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        bns_funding_id: Math.floor(Math.random() * 9000) + 1000
      }
      mockFundings.push(newFunding)
      return newFunding
    },
    
    update: async (id: string, data: Partial<Funding>) => {
      await new Promise(resolve => setTimeout(resolve, 600))
      const index = mockFundings.findIndex(f => f.id === id)
      if (index === -1) throw new Error('Funding not found')
      
      mockFundings[index] = {
        ...mockFundings[index],
        ...data,
        updated_at: new Date().toISOString()
      }
      return mockFundings[index]
    },
    
    delete: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 400))
      const index = mockFundings.findIndex(f => f.id === id)
      if (index === -1) throw new Error('Funding not found')
      
      mockFundings.splice(index, 1)
      return { success: true }
    }
  },

  advances: {
    list: async (params?: { 
      company_id?: string; 
      funding_id?: string; 
      employee_id?: string;
      status?: string;
      page?: number; 
      limit?: number; 
      search?: string;
      date_from?: string;
      date_to?: string;
    }) => {
      await new Promise(resolve => setTimeout(resolve, 800))
      
      console.log('🔍 API Debug - Params received:', params)
      console.log('🔍 API Debug - mockSalaryAdvances length:', mockSalaryAdvances.length)
      console.log('🔍 API Debug - First advance:', mockSalaryAdvances[0])
      
      let filtered = [...mockSalaryAdvances]
      
      // Filter by company (for COMPANY role)
      if (params?.company_id) {
        filtered = filtered.filter(advance => advance.company_id === params.company_id)
      }
      
      // Filter by funding (for FUNDING role)
      if (params?.funding_id) {
        filtered = filtered.filter(advance => advance.funding_id === params.funding_id)
      }
      
      // Filter by employee
      if (params?.employee_id) {
        filtered = filtered.filter(advance => advance.employee_id === params.employee_id)
      }
      
      // Filter by status
      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(advance => advance.status === params.status)
      }
      
      // Search by employee name or CPF
      if (params?.search) {
        const search = params.search.toLowerCase()
        filtered = filtered.filter(advance => 
          advance.employee_name.toLowerCase().includes(search) ||
          advance.employee_cpf.includes(search) ||
          advance.id.toLowerCase().includes(search)
        )
      }
      
      // Filter by date range
      if (params?.date_from) {
        filtered = filtered.filter(advance => 
          new Date(advance.requested_at) >= new Date(params.date_from!)
        )
      }
      
      if (params?.date_to) {
        filtered = filtered.filter(advance => 
          new Date(advance.requested_at) <= new Date(params.date_to!)
        )
      }
      
      // Sort by most recent first
      filtered.sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime())
      
      console.log('🔍 API Debug - Filtered result length:', filtered.length)
      console.log('🔍 API Debug - Filtered result:', filtered)
      
      return {
        data: filtered,
        total: filtered.length,
        page: params?.page || 1,
        pageSize: params?.limit || 10
      }
    },
    
    get: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 500))
      const advance = mockSalaryAdvances.find(a => a.id === id)
      if (!advance) throw new Error('Adiantamento não encontrado')
      return { data: advance }
    },
    
    approve: async (id: string, notes?: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000))
      const index = mockSalaryAdvances.findIndex(a => a.id === id)
      if (index === -1) throw new Error('Adiantamento não encontrado')
      
      if (mockSalaryAdvances[index].status !== 'pending') {
        throw new Error('Apenas adiantamentos pendentes podem ser aprovados')
      }
      
      mockSalaryAdvances[index] = {
        ...mockSalaryAdvances[index],
        status: 'approved' as const,
        approved_at: new Date().toISOString(),
        approval_notes: notes
      } as any
      
      return { data: mockSalaryAdvances[index] }
    },
    
    reject: async (id: string, reason: string) => {
      await new Promise(resolve => setTimeout(resolve, 800))
      const index = mockSalaryAdvances.findIndex(a => a.id === id)
      if (index === -1) throw new Error('Adiantamento não encontrado')
      
      if (mockSalaryAdvances[index].status !== 'pending') {
        throw new Error('Apenas adiantamentos pendentes podem ser rejeitados')
      }
      
      mockSalaryAdvances[index] = {
        ...mockSalaryAdvances[index],
        status: 'rejected' as const,
        rejected_at: new Date().toISOString(),
        rejection_reason: reason
      } as any
      
      return { data: mockSalaryAdvances[index] }
    },
    
    getStats: async (params?: { company_id?: string; funding_id?: string }) => {
      await new Promise(resolve => setTimeout(resolve, 600))
      
      let filtered = [...mockSalaryAdvances]
      
      if (params?.company_id) {
        filtered = filtered.filter(advance => advance.company_id === params.company_id)
      }
      
      if (params?.funding_id) {
        filtered = filtered.filter(advance => advance.funding_id === params.funding_id)
      }
      
      const stats = {
        total: filtered.length,
        pending: filtered.filter(a => a.status === 'pending').length,
        approved: filtered.filter(a => a.status === 'approved').length,
        completed: filtered.filter(a => a.status === 'completed').length,
        rejected: filtered.filter(a => a.status === 'rejected').length,
        failed: filtered.filter(a => a.status === 'failed').length,
        processing: filtered.filter(a => a.status === 'processing').length,
        totalAmount: filtered.reduce((sum, a) => sum + a.amount, 0),
        totalFees: filtered.reduce((sum, a) => sum + a.fee_amount_funding + a.fee_amount_company + a.fee_amount_corporation, 0),
        averageAmount: filtered.length > 0 ? filtered.reduce((sum, a) => sum + a.amount, 0) / filtered.length : 0,
        approvalRate: filtered.length > 0 ? 
          (filtered.filter(a => ['approved', 'completed', 'processing'].includes(a.status)).length / filtered.length) * 100 : 0
      }
      
      return { data: stats }
    }
  },

  // Funding APIs
  funding: {
    getPerformance: async () => {
      await new Promise(resolve => setTimeout(resolve, 500))
      return { data: mockFundingPerformance }
    },

    getCompanies: async (params?: { search?: string; riskLevel?: string; status?: string }) => {
      await new Promise(resolve => setTimeout(resolve, 600))
      
      let filtered = [...mockFundingCompanies]
      
      if (params?.search) {
        const search = params.search.toLowerCase()
        filtered = filtered.filter(company => 
          company.name.toLowerCase().includes(search) ||
          company.cnpj.includes(search)
        )
      }
      
      if (params?.riskLevel && params.riskLevel !== 'all') {
        filtered = filtered.filter(company => company.riskLevel === params.riskLevel)
      }
      
      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(company => company.status === params.status)
      }
      
      return {
        data: filtered,
        total: filtered.length
      }
    },

    getInvestmentHistory: async () => {
      await new Promise(resolve => setTimeout(resolve, 400))
      return { data: mockInvestmentHistory }
    },

    getRiskAlerts: async (params?: { severity?: string; status?: string }) => {
      await new Promise(resolve => setTimeout(resolve, 300))
      
      let filtered = [...mockRiskAlerts]
      
      if (params?.severity && params.severity !== 'all') {
        filtered = filtered.filter(alert => alert.severity === params.severity)
      }
      
      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(alert => alert.status === params.status)
      }
      
      // Sort by most recent first
      filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      
      return {
        data: filtered,
        total: filtered.length
      }
    },

    getMonthlyPerformance: async () => {
      await new Promise(resolve => setTimeout(resolve, 400))
      return { data: mockMonthlyPerformance }
    },

    resolveAlert: async (alertId: string) => {
      await new Promise(resolve => setTimeout(resolve, 500))
      const index = mockRiskAlerts.findIndex(alert => alert.id === alertId)
      if (index !== -1) {
        mockRiskAlerts[index].status = 'resolved' as any
      }
      return { success: true }
    }
  },

  cnab: {
    upload: async (file: File, operationType: 'payroll' | 'bill_payment') => {
      // Simular validação do arquivo
      await new Promise(resolve => setTimeout(resolve, 500))
      
      if (!file.name.endsWith('.txt')) {
        throw new Error('Apenas arquivos .txt são aceitos')
      }
      
      if (file.size > 10 * 1024 * 1024) { // 10MB
        throw new Error('Arquivo muito grande. Máximo 10MB')
      }
      
      // Simular processamento
      const fileId = `cnab-${Date.now()}`
      const mockFile = {
        id: fileId,
        filename: file.name,
        operation_type: operationType,
        status: 'uploaded' as const,
        total_records: Math.floor(Math.random() * 200) + 50,
        processed_records: 0,
        failed_records: 0,
        created_at: new Date().toISOString()
      }
      
      // Simular progresso de processamento
      setTimeout(() => {
        const updatedFile = { ...mockFile, status: 'processing' as const } as any
        mockCNABFiles.unshift(updatedFile)
      }, 1000)
      
      setTimeout(() => {
        const index = mockCNABFiles.findIndex(f => f.id === fileId)
        if (index >= 0) {
          (mockCNABFiles[index] as any) = {
            ...mockCNABFiles[index],
            status: 'processed' as const,
            processed_records: mockFile.total_records - Math.floor(Math.random() * 3),
            failed_records: Math.floor(Math.random() * 3),
            processed_at: new Date().toISOString()
          }
        }
      }, 3000)
      
      return { data: mockFile }
    },
    
    list: async () => {
      await new Promise(resolve => setTimeout(resolve, 800))
      return { data: mockCNABFiles }
    },
    
    get: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 500))
      const file = mockCNABFiles.find(f => f.id === id)
      if (!file) throw new Error('Arquivo não encontrado')
      return { data: file }
    },
    
    getRecords: async (fileId: string) => {
      await new Promise(resolve => setTimeout(resolve, 600))
      const records = mockCNABRecords.filter(r => r.file_id === fileId)
      return { data: records }
    },
    
    reprocess: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000))
      return { message: 'Arquivo enviado para reprocessamento' }
    },
    
    download: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 500))
      // Simular download
      const blob = new Blob(['Conteúdo do arquivo CNAB mocado'], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `cnab_${id}.txt`
      a.click()
      URL.revokeObjectURL(url)
    }
  }
} 