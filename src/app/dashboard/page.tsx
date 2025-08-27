'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth-store'
import { fundingDashboardAPI } from '@/lib/api'
import MainLayout from '@/components/layout/main-layout'
import { 
  PerformanceMetric,
  MonthlyAdvancesChart,
  CompanyDistributionChart,
  PeakHoursChart,
  GrowthAnalysisChart,
  FundingComparisonChart,
  DepartmentStatusChart
} from '@/components/dashboard/advanced-charts'
import { 
  TrendingUp, 
  DollarSign, 
  Building2, 
  BarChart3,
  RefreshCw
} from 'lucide-react'

// Tipos para os dados do dashboard
interface FundingDashboardData {
  // 🔝 Visão Geral (KPIs em destaque)
  roi_total: number
  total_adiantado_mes: number
  saldo_em_aberto: number
  taxas_totais_mes: number
  
  // 📊 Exposição e Concentração
  exposicao_por_empresa: Array<{
    empresa: string
    percentual: number
    valor: number
  }>
  
  top5_empresas_rentaveis: Array<{
    empresa: string
    roi: number
    volume: number
  }>
  
  // 💵 Uso e Eficiência
  ticket_medio_geral: number
  ticket_medio_por_empresa: Array<{
    empresa: string
    ticket_medio: number
  }>
  
  frequencia_uso: Array<{
    empresa: string
    percentual: number
  }>
  
  // 📈 Dinâmica Temporal
  volume_mensal: Array<{
    mes: string
    quantidade: number
    valor: number
  }>
  
  fluxo_caixa: {
    saidas: number
    entradas: number
  }
  
  sazonalidade: Array<{
    mes: string
    volume: number
  }>
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [dashboardData, setDashboardData] = useState<FundingDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await fundingDashboardAPI.getDashboard()
      setDashboardData(data)
    } catch (err) {
      console.error('Erro ao carregar dados do dashboard:', err)
      setError('Erro ao carregar dados do dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.role === 'FUNDING') {
      loadDashboardData()
    }
  }, [user])

  const formatMoney = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`
  }

  // Se não for funding, mostrar mensagem
  if (user?.role !== 'FUNDING') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Dashboard disponível apenas para usuários Funding</p>
        </div>
      </MainLayout>
    )
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p>Carregando dashboard...</p>
        </div>
      </MainLayout>
    )
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-red-500">{error}</p>
        </div>
      </MainLayout>
    )
  }

  if (!dashboardData) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Nenhum dado disponível</p>
        </div>
      </MainLayout>
    )
  }

  // Converter dados para o formato dos gráficos
  const monthlyData = dashboardData.volume_mensal.map(item => ({
    month: item.mes,
    advances: item.quantidade,
    amount: item.valor,
    employees: 0 // Não temos esse dado, mas o gráfico precisa
  }))

  const companyDistribution = dashboardData.exposicao_por_empresa.map(item => ({
    name: item.empresa,
    value: item.percentual,
    amount: item.valor,
    color: '#8B5CF6'
  }))

  const performanceMetrics = [
    {
      title: 'ROI Total',
      value: formatPercent(dashboardData.roi_total),
      change: { value: 0, type: 'increase', formatted: '+0%' },
      trend: 'up' as const,
      icon: 'TrendingUp',
      color: 'green' as const
    },
    {
      title: 'Total Adiantado',
      value: formatMoney(dashboardData.total_adiantado_mes),
      change: { value: 0, type: 'increase', formatted: '+0%' },
      trend: 'up' as const,
      icon: 'DollarSign',
      color: 'blue' as const
    },
    {
      title: 'Saldo em Aberto',
      value: formatMoney(dashboardData.saldo_em_aberto),
      change: { value: 0, type: 'increase', formatted: '+0%' },
      trend: 'up' as const,
      icon: 'Building2',
      color: 'yellow' as const
    },
    {
      title: 'Taxas do Mês',
      value: formatMoney(dashboardData.taxas_totais_mes),
      change: { value: 0, type: 'increase', formatted: '+0%' },
      trend: 'up' as const,
      icon: 'BarChart3',
      color: 'red' as const
    }
  ]

  return (
    <MainLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Dashboard Funding
            </h1>
            <p className="text-muted-foreground mt-1">
              Visão geral dos adiantamentos e performance financeira
            </p>
          </div>
          <Button 
            onClick={loadDashboardData}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
        </div>

        {/* 🔝 Visão Geral (KPIs em destaque) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {performanceMetrics.map((metric, index) => (
            <PerformanceMetric
              key={index}
              title={metric.title}
              value={metric.value}
              change={metric.change.formatted}
              trend={metric.trend}
              icon={metric.icon}
              color={metric.color}
            />
          ))}
        </div>

        {/* 📊 Exposição e Concentração */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-600" />
                Exposição por Empresa
              </CardTitle>
              <CardDescription>Distribuição do capital por empresa</CardDescription>
            </CardHeader>
            <CardContent>
              <CompanyDistributionChart data={companyDistribution} />
            </CardContent>
          </Card>

          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Top 5 Empresas Mais Rentáveis
              </CardTitle>
              <CardDescription>Empresas com melhor ROI</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.top5_empresas_rentaveis.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                    <span className="text-sm font-medium text-gray-700">{item.empresa}</span>
                    <div className="text-right">
                      <div className="text-sm font-bold text-green-600">{formatPercent(item.roi)}</div>
                      <div className="text-xs text-muted-foreground">{formatMoney(item.volume)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 💵 Uso e Eficiência */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-600" />
                Ticket Médio Geral
              </CardTitle>
              <CardDescription>Valor médio por adiantamento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{formatMoney(dashboardData.ticket_medio_geral)}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-600" />
                Ticket Médio por Empresa
              </CardTitle>
              <CardDescription>Valor médio por empresa</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboardData.ticket_medio_por_empresa.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gradient-to-r from-purple-50 to-indigo-50 rounded border border-purple-100">
                    <span className="text-sm font-medium text-gray-700">{item.empresa}</span>
                    <span className="text-sm font-bold text-purple-600">{formatMoney(item.ticket_medio)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-orange-600" />
                Frequência de Uso
              </CardTitle>
              <CardDescription>% de funcionários que usaram o benefício</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboardData.frequencia_uso.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gradient-to-r from-orange-50 to-amber-50 rounded border border-orange-100">
                    <span className="text-sm font-medium text-gray-700">{item.empresa}</span>
                    <span className="text-sm font-bold text-orange-600">{formatPercent(item.percentual)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 📈 Dinâmica Temporal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Volume de Adiantamentos
              </CardTitle>
              <CardDescription>Quantidade e valor por mês</CardDescription>
            </CardHeader>
            <CardContent>
              <MonthlyAdvancesChart data={monthlyData} />
            </CardContent>
          </Card>

          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-600" />
                Fluxo de Caixa do Mês
              </CardTitle>
              <CardDescription>Saídas vs Entradas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-lg border border-red-100">
                  <span className="text-sm font-medium text-gray-700">Saídas (Adiantamentos)</span>
                  <span className="text-sm font-bold text-red-600">{formatMoney(dashboardData.fluxo_caixa.saidas)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                  <span className="text-sm font-medium text-gray-700">Entradas (Recebimentos)</span>
                  <span className="text-sm font-bold text-green-600">{formatMoney(dashboardData.fluxo_caixa.entradas)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sazonalidade */}
        <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              Sazonalidade
            </CardTitle>
            <CardDescription>Histórico de picos/demanda ao longo dos meses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {dashboardData.sazonalidade.map((item, index) => (
                <div key={index} className="text-center p-3 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border border-purple-100">
                  <div className="text-sm font-medium text-gray-700">{item.mes}</div>
                  <div className="text-lg font-bold text-purple-600">{formatMoney(item.volume)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
} 