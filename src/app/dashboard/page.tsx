'use client'

import React, { useState, useEffect } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { useAuthStore } from '@/stores/auth-store'
import { mockDashboardAPI } from '@/lib/mock-dashboard-data'
import { mockAPI } from '@/lib/mock-data'
import {
  PerformanceMetric,
  MonthlyAdvancesChart,
  CompanyDistributionChart,
  PeakHoursChart,
  GrowthAnalysisChart,
  FundingComparisonChart,
  TopEmployees
} from '@/components/dashboard/advanced-charts'
import {
  ROIPerformanceChart,
  InvestmentReturnChart,
  CompanyRiskChart,
  AdvancesVolumeChart,
  TopCompaniesChart
} from '@/components/funding/funding-charts'
import StatsCards from '@/components/dashboard/stats-cards'
import QuickActions from '@/components/dashboard/quick-actions'
import SystemStatus from '@/components/dashboard/system-status'
import RecentActivity from '@/components/dashboard/recent-activity'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  BarChart3, 
  Download, 
  RefreshCw,
  Calendar,
  TrendingUp,
  Eye,
  User,
  Plus,
  Building2,
  Wallet,
  FileText,
  Settings
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  
  console.log('🔍 Dashboard - User:', user);
  
  // Estados para os dados dos gráficos
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [companyDistribution, setCompanyDistribution] = useState<any[]>([])
  const [paymentStatus, setPaymentStatus] = useState<any[]>([])
  const [performanceMetrics, setPerformanceMetrics] = useState<any[]>([])
  const [peakHours, setPeakHours] = useState<any[]>([])
  const [fundingComparison, setFundingComparison] = useState<any[]>([])
  const [growthAnalysis, setGrowthAnalysis] = useState<any[]>([])
  const [topEmployees, setTopEmployees] = useState<any[]>([])
  const [executiveSummary, setExecutiveSummary] = useState<any>({})
  const [recentActivity, setRecentActivity] = useState<any[]>([])

  // Estados específicos para FUNDING
  const [fundingPerformance, setFundingPerformance] = useState<any>(null)
  const [fundingCompanies, setFundingCompanies] = useState<any[]>([])
  const [monthlyPerformance, setMonthlyPerformance] = useState<any[]>([])
  const [riskAlerts, setRiskAlerts] = useState<any[]>([])

  // Estados de loading
  const [loadingStates, setLoadingStates] = useState({
    monthly: true,
    company: true,
    payment: true,
    performance: true,
    peak: true,
    funding: true,
    growth: true,
    employees: true,
    summary: true,
    activity: true
  })

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Carregar dados do dashboard
  useEffect(() => {
    console.log('🔍 Dashboard - useEffect triggered, user:', user);
    
    const loadDashboardData = async () => {
      try {
        // Carregar dados em paralelo
        const [
          monthlyResponse,
          companyResponse,
          paymentResponse,
          performanceResponse,
          peakResponse,
          fundingResponse,
          growthResponse,
          employeesResponse,
          summaryResponse,
          activityResponse
        ] = await Promise.all([
          mockDashboardAPI.getMonthlyData(),
          mockDashboardAPI.getCompanyDistribution(),
          mockDashboardAPI.getPaymentStatus(),
          mockDashboardAPI.getPerformanceMetrics(),
          mockDashboardAPI.getPeakHours(),
          mockDashboardAPI.getFundingComparison(),
          mockDashboardAPI.getGrowthAnalysis(),
          mockDashboardAPI.getTopEmployees(),
          mockDashboardAPI.getExecutiveSummary(),
          Promise.resolve(mockAPI.getRecentActivity()) // Usar dados existentes
        ])

        // Atualizar estados
        setMonthlyData(monthlyResponse)
        setCompanyDistribution(companyResponse)
        setPaymentStatus(paymentResponse)
        setPerformanceMetrics(performanceResponse)
        setPeakHours(peakResponse)
        setFundingComparison(fundingResponse)
        setGrowthAnalysis(growthResponse)
        setTopEmployees(employeesResponse)
        setExecutiveSummary(summaryResponse)
        setRecentActivity(activityResponse)

        // Atualizar loading states
        setLoadingStates({
          monthly: false,
          company: false,
          payment: false,
          performance: false,
          peak: false,
          funding: false,
          growth: false,
          employees: false,
          summary: false,
          activity: false
        })

        setLastUpdated(new Date())
      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error)
      }
    }

    // Carregar dados específicos para FUNDING
    const loadFundingData = async () => {
      if (user?.role === 'FUNDING') {
        try {
          const [
            performanceResponse,
            companiesResponse,
            monthlyResponse,
            alertsResponse
          ] = await Promise.all([
            mockAPI.funding.getPerformance(),
            mockAPI.funding.getCompanies(),
            mockAPI.funding.getMonthlyPerformance(),
            mockAPI.funding.getRiskAlerts()
          ])

          setFundingPerformance(performanceResponse.data)
          setFundingCompanies(companiesResponse.data)
          setMonthlyPerformance(monthlyResponse.data)
          setRiskAlerts(alertsResponse.data)
        } catch (error) {
          console.error('Erro ao carregar dados do funding:', error)
        }
      }
    }

    loadDashboardData()
    loadFundingData()
  }, [user])

  const handleRefresh = async () => {
    setLoadingStates({
      monthly: true,
      company: true,
      payment: true,
      performance: true,
      peak: true,
      funding: true,
      growth: true,
      employees: true,
      summary: true,
      activity: true
    })

    // Recarregar dados
    const loadDashboardData = async () => {
      try {
        const [
          monthlyResponse,
          companyResponse,
          paymentResponse,
          performanceResponse,
          peakResponse,
          fundingResponse,
          growthResponse,
          employeesResponse,
          summaryResponse,
          activityResponse
        ] = await Promise.all([
          mockDashboardAPI.getMonthlyData(),
          mockDashboardAPI.getCompanyDistribution(),
          mockDashboardAPI.getPaymentStatus(),
          mockDashboardAPI.getPerformanceMetrics(),
          mockDashboardAPI.getPeakHours(),
          mockDashboardAPI.getFundingComparison(),
          mockDashboardAPI.getGrowthAnalysis(),
          mockDashboardAPI.getTopEmployees(),
          mockDashboardAPI.getExecutiveSummary(),
          Promise.resolve(mockAPI.getRecentActivity())
        ])

        setMonthlyData(monthlyResponse)
        setCompanyDistribution(companyResponse)
        setPaymentStatus(paymentResponse)
        setPerformanceMetrics(performanceResponse)
        setPeakHours(peakResponse)
        setFundingComparison(fundingResponse)
        setGrowthAnalysis(growthResponse)
        setTopEmployees(employeesResponse)
        setExecutiveSummary(summaryResponse)
        setRecentActivity(activityResponse)

        setLoadingStates({
          monthly: false,
          company: false,
          payment: false,
          performance: false,
          peak: false,
          funding: false,
          growth: false,
          employees: false,
          summary: false,
          activity: false
        })

        setLastUpdated(new Date())
      } catch (error) {
        console.error('Erro ao recarregar dados:', error)
      }
    }

    await loadDashboardData()
  }

  const formatLastUpdated = (date: Date) => {
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getWelcomeMessage = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Bom dia'
    if (hour < 18) return 'Boa tarde'
    return 'Boa noite'
  }

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'ADMIN':
        return 'Administrador AxxisPay'
      case 'COMPANY':
        return 'Empresa'
      case 'FUNDING':
        return 'Funding Partner'
      default:
        return user?.role || 'Usuário'
    }
  }

  // Ações rápidas baseadas no role
  const getQuickActions = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { label: 'Empresas', icon: Building2, href: '/companies' },
          { label: 'Fundings', icon: Wallet, href: '/fundings' },
          { label: 'Relatórios', icon: FileText, href: '/reports' },
          { label: 'Configurações', icon: Settings, href: '/settings' }
        ]
      case 'COMPANY':
        return [
          { label: 'Funcionários', icon: User, href: '/employees' },
          { label: 'Upload CNAB', icon: Plus, href: '/cnab/upload' },
          { label: 'Adiantamentos', icon: BarChart3, href: '/advances' },
          { label: 'Relatórios', icon: FileText, href: '/reports' }
        ]
      case 'FUNDING':
        return [
          { label: 'Performance', icon: TrendingUp, href: '/analytics' },
          { label: 'Portfólio', icon: Building2, href: '/portfolio' },
          { label: 'Relatórios', icon: FileText, href: '/reports' },
          { label: 'Configurações', icon: Settings, href: '/funding-settings' }
        ]
      default:
        return []
    }
  }

  if (!user) return null

  console.log('🔍 Dashboard - Rendering with user:', user);

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-4">
        {/* Teste simples */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Dashboard Teste - Funcionando!
          </h1>
          <p className="text-gray-600">
            Usuário: {user?.name} ({user?.role})
          </p>
          <p className="text-gray-600">
            Email: {user?.email}
          </p>
          <p className="text-gray-600">
            Última atualização: {formatLastUpdated(lastUpdated)}
          </p>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900">Debug Info:</h3>
            <p className="text-sm text-blue-700">Dashboard carregado com sucesso!</p>
            <p className="text-sm text-blue-700">Timestamp: {new Date().toISOString()}</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Header Personalizado com Ações Rápidas */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {getWelcomeMessage()}, {user.name}!
                </h1>
                <p className="text-gray-600 text-sm">
                  {getRoleLabel()} • Dashboard Avançado
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                  <Calendar className="w-3 h-3" />
                  Última atualização: {formatLastUpdated(lastUpdated)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              
              {/* Ações Rápidas no Header */}
              <div className="flex items-center gap-2">
                {getQuickActions().map((action, index) => {
                  const Icon = action.icon
                  return (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="bg-white/60 border-white/40 hover:bg-white/80 text-gray-700 hover:text-gray-900"
                      onClick={() => router.push(action.href)}
                    >
                      <Icon className="w-4 h-4 mr-1" />
                      {action.label}
                    </Button>
                  )
                })}
              </div>

              <div className="w-px h-8 bg-gray-300 mx-2"></div>

              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                className="bg-white/60 border-white/40 hover:bg-white/80"
                disabled={Object.values(loadingStates).some(loading => loading)}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${Object.values(loadingStates).some(loading => loading) ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
              <Button 
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar Relatório
              </Button>
            </div>
          </div>

          {/* Stats Cards Principais */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Stats Cards (Teste)</h2>
            <p>Componente StatsCards será carregado aqui...</p>
          </div>
          {/* <StatsCards /> */}

          {/* Métricas de Performance */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {loadingStates.performance ? (
              // Loading skeletons
              Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                      <div className="w-12 h-3 bg-gray-300 rounded"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="w-20 h-3 bg-gray-300 rounded"></div>
                      <div className="w-14 h-5 bg-gray-300 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              performanceMetrics.map((metric, index) => (
                <PerformanceMetric
                  key={index}
                  title={metric.title}
                  value={metric.value}
                  change={metric.change.formatted}
                  trend={metric.trend}
                  icon={metric.icon}
                  color={metric.color}
                />
              ))
            )}
          </div>

          {/* Dashboard específico para FUNDING */}
          {user?.role === 'FUNDING' ? (
            <>
              {/* Stats Cards específicos para FUNDING */}
              {fundingPerformance && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200/50 shadow-lg">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                          +{fundingPerformance.roi.toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">ROI Total</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {fundingPerformance.roi.toFixed(1)}%
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/50 shadow-lg">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                          <Wallet className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                          Investido
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">Total Investido</p>
                      <p className="text-2xl font-bold text-gray-900">
                        R$ {(fundingPerformance.totalInvested / 1000000).toFixed(1)}M
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200/50 shadow-lg">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                          <BarChart3 className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                          Ativos
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">Adiantamentos Ativos</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {fundingPerformance.activeAdvances}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/50 shadow-lg">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                          <Eye className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs font-medium text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                          {fundingPerformance.defaultRate.toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">Taxa de Inadimplência</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {fundingPerformance.defaultRate.toFixed(1)}%
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Gráficos específicos para FUNDING */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ROIPerformanceChart data={monthlyPerformance} />
                <InvestmentReturnChart data={monthlyPerformance} />
                <CompanyRiskChart companies={fundingCompanies} />
                <AdvancesVolumeChart data={monthlyPerformance} />
                <TopCompaniesChart companies={fundingCompanies} />
              </div>

              {/* Alertas de Risco */}
              {riskAlerts.length > 0 && (
                <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Eye className="w-5 h-5 text-orange-500" />
                      Alertas de Risco
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {riskAlerts.slice(0, 5).map((alert) => (
                        <div key={alert.id} className="flex items-center justify-between p-3 bg-white/60 rounded-lg border border-gray-200/50">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              alert.severity === 'high' ? 'bg-red-500' :
                              alert.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                            }`}></div>
                            <div>
                              <p className="font-medium text-gray-900">{alert.company_name}</p>
                              <p className="text-sm text-gray-600">{alert.message}</p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            Resolver
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <>
              {/* Dashboard padrão para ADMIN e COMPANY */}
              {/* Gráficos Principais - 2 por linha */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Gráfico Mensal */}
            {loadingStates.monthly ? (
              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                    <div className="space-y-2">
                      <div className="w-40 h-4 bg-gray-300 rounded"></div>
                      <div className="w-32 h-3 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[320px] bg-gray-200 rounded-lg"></div>
                </CardContent>
              </Card>
            ) : (
              <MonthlyAdvancesChart data={monthlyData} />
            )}

            {/* Distribuição por Empresa */}
            {loadingStates.company ? (
              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                    <div className="space-y-2">
                      <div className="w-40 h-4 bg-gray-300 rounded"></div>
                      <div className="w-32 h-3 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[320px] bg-gray-200 rounded-lg"></div>
                </CardContent>
              </Card>
            ) : (
              <CompanyDistributionChart data={companyDistribution} />
            )}

            {/* Horários de Pico */}
            {loadingStates.peak ? (
              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                    <div className="space-y-2">
                      <div className="w-28 h-4 bg-gray-300 rounded"></div>
                      <div className="w-36 h-3 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[320px] bg-gray-200 rounded-lg"></div>
                </CardContent>
              </Card>
            ) : (
              <PeakHoursChart data={peakHours} />
            )}

            {/* Análise de Crescimento */}
            {loadingStates.growth ? (
              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                    <div className="space-y-2">
                      <div className="w-36 h-4 bg-gray-300 rounded"></div>
                      <div className="w-44 h-3 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[320px] bg-gray-200 rounded-lg"></div>
                </CardContent>
              </Card>
            ) : (
              <GrowthAnalysisChart data={growthAnalysis} />
            )}

            {/* Comparação de Fundings */}
            {loadingStates.funding ? (
              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                    <div className="space-y-2">
                      <div className="w-40 h-4 bg-gray-300 rounded"></div>
                      <div className="w-28 h-3 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[320px] bg-gray-200 rounded-lg"></div>
                </CardContent>
              </Card>
            ) : (
              <FundingComparisonChart data={fundingComparison} />
            )}

            {/* Top Funcionários */}
            {loadingStates.employees ? (
              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                    <div className="space-y-2">
                      <div className="w-28 h-4 bg-gray-300 rounded"></div>
                      <div className="w-36 h-3 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                          <div className="space-y-1">
                            <div className="w-20 h-3 bg-gray-300 rounded"></div>
                            <div className="w-16 h-2 bg-gray-300 rounded"></div>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="w-16 h-3 bg-gray-300 rounded"></div>
                          <div className="w-12 h-2 bg-gray-300 rounded"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <TopEmployees data={topEmployees} />
            )}

          </div>

          {/* Atividade Recente + Status do Sistema na mesma linha */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Atividade Recente - 2 colunas */}
            <div className="lg:col-span-2">
              {loadingStates.activity ? (
                <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                      <div className="space-y-2">
                        <div className="w-28 h-4 bg-gray-300 rounded"></div>
                        <div className="w-36 h-3 bg-gray-300 rounded"></div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-gray-200 rounded-lg">
                          <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="w-full h-3 bg-gray-300 rounded"></div>
                            <div className="w-3/4 h-2 bg-gray-300 rounded"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <RecentActivity activities={recentActivity} maxItems={4} />
              )}
            </div>

            {/* Status do Sistema - 1 coluna */}
            <div className="lg:col-span-1">
              <SystemStatus />
            </div>

          </div>
            </>
          )}

        </div>
      </div>
    </MainLayout>
  )
} 