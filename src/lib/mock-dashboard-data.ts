// Mock data específica para dashboard avançado
export const mockDashboardData = {
  // Dados para gráfico de adiantamentos por mês (corrigido)
  monthlyAdvances: [
    { month: 'Jan', quantidade: 1200, valor: 850000 },
    { month: 'Fev', quantidade: 1350, valor: 920000 },
    { month: 'Mar', quantidade: 1180, valor: 780000 },
    { month: 'Abr', quantidade: 1450, valor: 1100000 },
    { month: 'Mai', quantidade: 1620, valor: 1250000 },
    { month: 'Jun', quantidade: 1380, valor: 980000 },
    { month: 'Jul', quantidade: 1550, valor: 1180000 },
    { month: 'Ago', quantidade: 1720, valor: 1320000 },
    { month: 'Set', quantidade: 1480, valor: 1050000 },
    { month: 'Out', quantidade: 1650, valor: 1280000 },
    { month: 'Nov', quantidade: 1580, valor: 1150000 },
    { month: 'Dez', quantidade: 1890, valor: 1450000 }
  ],

  // Dados para gráfico de distribuição por empresa
  companyDistribution: [
    { name: 'Tech Solutions', value: 25, amount: 2500000, color: '#8B5CF6' },
    { name: 'Inovação Digital', value: 18, amount: 1800000, color: '#06B6D4' },
    { name: 'Construção ABC', value: 15, amount: 1200000, color: '#10B981' },
    { name: 'Comércio XYZ', value: 12, amount: 950000, color: '#F59E0B' },
    { name: 'Serviços Pro', value: 10, amount: 780000, color: '#EF4444' },
    { name: 'Logística Fast', value: 8, amount: 600000, color: '#8B5A2B' },
    { name: 'Educação Plus', value: 7, amount: 520000, color: '#EC4899' },
    { name: 'Outros', value: 5, amount: 380000, color: '#6B7280' }
  ],

  // Dados para gráfico de status de pagamento
  paymentStatus: [
    { status: 'Pagos', count: 8450, percentage: 85, color: '#10B981' },
    { status: 'Pendentes', count: 980, percentage: 10, color: '#F59E0B' },
    { status: 'Atrasados', count: 320, percentage: 3, color: '#EF4444' },
    { status: 'Cancelados', count: 180, percentage: 2, color: '#6B7280' }
  ],

  // Dados para gráfico de faixas salariais
  salaryRanges: [
    { range: 'Até R$ 2.000', count: 1200, percentage: 24, avgAdvance: 450 },
    { range: 'R$ 2.001 - R$ 4.000', count: 1800, percentage: 36, avgAdvance: 680 },
    { range: 'R$ 4.001 - R$ 6.000', count: 1100, percentage: 22, avgAdvance: 920 },
    { range: 'R$ 6.001 - R$ 8.000', count: 600, percentage: 12, avgAdvance: 1250 },
    { range: 'Acima de R$ 8.000', count: 300, percentage: 6, avgAdvance: 1680 }
  ],

  // Dados para métricas de performance
  performanceMetrics: [
    {
      title: 'Taxa de Aprovação',
      value: '94.5%',
      change: { value: 2.3, type: 'increase', formatted: '+2.3%' },
      trend: 'up',
      icon: 'CheckCircle',
      color: 'green'
    },
    {
      title: 'Tempo Médio de Processamento',
      value: '2.4h',
      change: { value: -12.5, type: 'decrease', formatted: '-15min' },
      trend: 'up',
      icon: 'Clock',
      color: 'blue'
    },
    {
      title: 'Taxa de Inadimplência',
      value: '1.2%',
      change: { value: -0.3, type: 'decrease', formatted: '-0.3%' },
      trend: 'up',
      icon: 'Shield',
      color: 'green'
    },
    {
      title: 'Satisfação do Cliente',
      value: '4.8/5',
      change: { value: 0.2, type: 'increase', formatted: '+0.2' },
      trend: 'up',
      icon: 'Star',
      color: 'yellow'
    }
  ],

  // Dados para gráfico de horários de pico
  peakHours: [
    { hour: '06:00', requests: 45 },
    { hour: '07:00', requests: 120 },
    { hour: '08:00', requests: 280 },
    { hour: '09:00', requests: 420 },
    { hour: '10:00', requests: 380 },
    { hour: '11:00', requests: 320 },
    { hour: '12:00', requests: 280 },
    { hour: '13:00', requests: 350 },
    { hour: '14:00', requests: 450 },
    { hour: '15:00', requests: 520 },
    { hour: '16:00', requests: 480 },
    { hour: '17:00', requests: 380 },
    { hour: '18:00', requests: 220 },
    { hour: '19:00', requests: 150 },
    { hour: '20:00', requests: 80 },
    { hour: '21:00', requests: 45 },
    { hour: '22:00', requests: 25 },
    { hour: '23:00', requests: 15 }
  ],

  // Dados para comparação de fundings (corrigido)
  fundingComparison: [
    { name: 'Funding A', value: 48 },
    { name: 'Funding B', value: 42 },
    { name: 'Funding C', value: 39 },
    { name: 'Funding D', value: 31 },
    { name: 'Funding E', value: 28 },
    { name: 'Funding F', value: 22 }
  ],

  // Dados para análise de crescimento (corrigido)
  growthAnalysis: [
    { quarter: 'Q1 2023', novasEmpresas: 1200, novosFuncionarios: 2400, volume: 8500 },
    { quarter: 'Q2 2023', novasEmpresas: 1500, novosFuncionarios: 3200, volume: 11200 },
    { quarter: 'Q3 2023', novasEmpresas: 1800, novosFuncionarios: 3800, volume: 13800 },
    { quarter: 'Q4 2023', novasEmpresas: 2200, novosFuncionarios: 4500, volume: 16200 },
    { quarter: 'Q1 2024', novasEmpresas: 2800, novosFuncionarios: 5200, volume: 18900 },
    { quarter: 'Q2 2024', novasEmpresas: 3200, novosFuncionarios: 6100, volume: 22400 }
  ],

  // Dados para mapa de calor de atividade
  activityHeatmap: [
    { day: 'Dom', '00-06': 5, '06-12': 15, '12-18': 25, '18-24': 10 },
    { day: 'Seg', '00-06': 8, '06-12': 45, '12-18': 85, '18-24': 35 },
    { day: 'Ter', '00-06': 12, '06-12': 52, '12-18': 92, '18-24': 42 },
    { day: 'Qua', '00-06': 10, '06-12': 48, '12-18': 88, '18-24': 38 },
    { day: 'Qui', '00-06': 15, '06-12': 55, '12-18': 95, '18-24': 45 },
    { day: 'Sex', '00-06': 18, '06-12': 62, '12-18': 98, '18-24': 52 },
    { day: 'Sáb', '00-06': 8, '06-12': 28, '12-18': 45, '18-24': 22 }
  ],

  // Dados para top funcionários
  topEmployees: [
    { name: 'Ana Silva', company: 'Tech Solutions', advances: 24, totalAmount: 18500, avgAmount: 770 },
    { name: 'Carlos Santos', company: 'Inovação Digital', advances: 22, totalAmount: 19800, avgAmount: 900 },
    { name: 'Maria Oliveira', company: 'Construção ABC', advances: 20, totalAmount: 16200, avgAmount: 810 },
    { name: 'João Costa', company: 'Comércio XYZ', advances: 19, totalAmount: 17100, avgAmount: 900 },
    { name: 'Fernanda Lima', company: 'Serviços Pro', advances: 18, totalAmount: 15300, avgAmount: 850 }
  ],

  // Resumo executivo
  executiveSummary: {
    totalAdvances: 18930,
    totalAmount: 14500000,
    activeCompanies: 89,
    activeEmployees: 5420,
    avgProcessingTime: '2.4h',
    approvalRate: 94.5,
    monthlyGrowth: 12.3,
    customerSatisfaction: 4.8
  }
}

// Função para simular delay de API
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Mock API para dashboard
export const mockDashboardAPI = {
  getMonthlyData: async () => {
    await delay(800)
    return mockDashboardData.monthlyAdvances
  },
  
  getCompanyDistribution: async () => {
    await delay(600)
    return mockDashboardData.companyDistribution
  },
  
  getPaymentStatus: async () => {
    await delay(500)
    return mockDashboardData.paymentStatus
  },
  
  getPerformanceMetrics: async () => {
    await delay(400)
    return mockDashboardData.performanceMetrics
  },
  
  getPeakHours: async () => {
    await delay(700)
    return mockDashboardData.peakHours
  },
  
  getFundingComparison: async () => {
    await delay(900)
    return mockDashboardData.fundingComparison
  },
  
  getGrowthAnalysis: async () => {
    await delay(1000)
    return mockDashboardData.growthAnalysis
  },
  
  getTopEmployees: async () => {
    await delay(600)
    return mockDashboardData.topEmployees
  },
  
  getExecutiveSummary: async () => {
    await delay(300)
    return mockDashboardData.executiveSummary
  }
} 