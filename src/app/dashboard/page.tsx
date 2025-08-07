'use client'

import React, { useState, useEffect } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { useAuthStore } from '@/stores/auth-store'
import { mockDashboardAPI } from '@/lib/mock-dashboard-data'
import { mockAPI } from '@/lib/mock-data'
import {
  MonthlyAdvancesChart,
  TopEmployees,
  DepartmentStatusChart
} from '@/components/dashboard/advanced-charts'
import {
  ROIPerformanceChart,
  InvestmentReturnChart,
  CompanyRiskChart,
  AdvancesVolumeChart,
  TopCompaniesChart
} from '@/components/funding/funding-charts'
import StatsCards from '@/components/dashboard/stats-cards'

import SystemStatus from '@/components/dashboard/system-status'
import RecentActivity from '@/components/dashboard/recent-activity'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  BarChart3, 
  Download, 
  RotateCw,
  Calendar,
  TrendingUp,
  Eye,
  Wallet,
  CheckCircle
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  

  
  // Estados para os dados dos gráficos
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [topEmployees, setTopEmployees] = useState<any[]>([])
  const [departmentStatus, setDepartmentStatus] = useState<any[]>([])
  const [recentActivity, setRecentActivity] = useState<any[]>([])

  // Estados específicos para FUNDING
  const [fundingPerformance, setFundingPerformance] = useState<any>(null)
  const [fundingCompanies, setFundingCompanies] = useState<any[]>([])
  const [monthlyPerformance, setMonthlyPerformance] = useState<any[]>([])
  const [riskAlerts, setRiskAlerts] = useState<any[]>([])

  // Estados de loading
  const [loadingStates, setLoadingStates] = useState({
    monthly: true,
    performance: true,
    employees: true,
    activity: true
  })

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Carregar dados do dashboard
  useEffect(() => {

    
    const loadDashboardData = async () => {
      try {
        // Carregar dados em paralelo
        const [
          monthlyResponse,
          employeesResponse,
          activityResponse
        ] = await Promise.all([
          mockDashboardAPI.getMonthlyData(),
          mockDashboardAPI.getTopEmployees(),
          Promise.resolve(mockAPI.getRecentActivity()) // Usar dados existentes
        ])

        // Dados mock para status por departamento
        const departmentData = [
          { department: 'TI', approved: 45, pending: 8, rejected: 3 },
          { department: 'RH', approved: 32, pending: 5, rejected: 2 },
          { department: 'Financeiro', approved: 28, pending: 4, rejected: 1 },
          { department: 'Vendas', approved: 38, pending: 6, rejected: 2 },
          { department: 'Marketing', approved: 24, pending: 3, rejected: 1 }
        ]

        // Atualizar estados
        setMonthlyData(monthlyResponse)
        setTopEmployees(employeesResponse)
        setDepartmentStatus(departmentData)
        setRecentActivity(activityResponse)

        // Atualizar loading states
        setLoadingStates({
          monthly: false,
          performance: false,
          employees: false,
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
      performance: true,
      employees: true,
      activity: true
    })

    // Recarregar dados
    const loadDashboardData = async () => {
      try {
        const [
          monthlyResponse,
          employeesResponse,
          activityResponse
        ] = await Promise.all([
          mockDashboardAPI.getMonthlyData(),
          mockDashboardAPI.getTopEmployees(),
          Promise.resolve(mockAPI.getRecentActivity())
        ])

        setMonthlyData(monthlyResponse)
        setTopEmployees(employeesResponse)
        setRecentActivity(activityResponse)

        setLoadingStates({
          monthly: false,
          performance: false,
          employees: false,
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



  // Verificar se o usuário está autenticado
  useEffect(() => {
    if (!user) {
      console.log('❌ Dashboard - No user found, redirecting to login')
      router.replace('/login')
    }
  }, [user, router])

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticação...</p>
        </div>
      </div>
    )
  }



  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-4">

        <div className="max-w-7xl mx-auto space-y-6">
          
                    {/* Header Simplificado */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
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
                    {getRoleLabel()} • Dashboard
                  </p>
                  <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                    <Calendar className="w-3 h-3" />
                    Última atualização: {formatLastUpdated(lastUpdated)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleRefresh}
                  variant="outline"
                  size="sm"
                  className="bg-white border-gray-200 hover:bg-gray-50"
                  disabled={Object.values(loadingStates).some(loading => loading)}
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${Object.values(loadingStates).some(loading => loading) ? 'animate-spin' : ''}`} />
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
          </div>

          {/* Stats Cards Principais */}
          <StatsCards />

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
            
            {/* Gráfico de Adiantamentos por Mês */}
            {loadingStates.monthly ? (
              <Card className="bg-white border border-gray-100 shadow-sm animate-pulse">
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

            {/* Status dos Adiantamentos */}
            {loadingStates.performance ? (
              <Card className="bg-white border border-gray-100 shadow-sm animate-pulse">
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
              <Card className="bg-white border border-gray-100 shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Status dos Adiantamentos</h3>
                      <p className="text-sm text-gray-600">Distribuição por status</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-medium text-gray-900">Aprovados</span>
                      </div>
                      <span className="text-lg font-bold text-green-600">1.247</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="font-medium text-gray-900">Pendentes</span>
                      </div>
                      <span className="text-lg font-bold text-yellow-600">23</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="font-medium text-gray-900">Rejeitados</span>
                      </div>
                      <span className="text-lg font-bold text-red-600">8</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            </div>

            {/* Gráficos lado a lado */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Funcionários */}
              <div className="w-full">
                {loadingStates.employees ? (
                  <Card className="bg-white border border-gray-100 shadow-sm animate-pulse">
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

              {/* Status por Departamento */}
              <div className="w-full">
                <DepartmentStatusChart data={departmentStatus} />
              </div>
            </div>

          {/* Atividade Recente + Status do Sistema na mesma linha */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Atividade Recente - 2 colunas */}
            <div className="lg:col-span-2">
              {loadingStates.activity ? (
                <Card className="bg-white border border-gray-100 shadow-sm animate-pulse">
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
                <RecentActivity activities={recentActivity} maxItems={5} />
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