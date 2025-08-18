'use client'

import React, { useState, useEffect } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { useAuthStore } from '@/stores/auth-store'
import { dashboardAdminAPI, dashboardCompanyAPI, dashboardFundingAPI } from '@/lib/client'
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
  
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [topEmployees, setTopEmployees] = useState<any[]>([])
  const [departmentStatus, setDepartmentStatus] = useState<any[]>([])
  const [recentActivity, setRecentActivity] = useState<any[]>([])

  // FUNDING
  const [fundingStats, setFundingStats] = useState<any>(null)
  const [fundingCompanies, setFundingCompanies] = useState<any[]>([])
  const [fundingMonthly, setFundingMonthly] = useState<any[]>([])
  const [riskAlerts, setRiskAlerts] = useState<any[]>([])

  // COMPANY
  const [companyStats, setCompanyStats] = useState<any>(null)

  // ADMIN
  const [adminStats, setAdminStats] = useState<any>(null)

  const [loadingStates, setLoadingStates] = useState({
    monthly: true,
    performance: true,
    employees: true,
    activity: true
  })

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  useEffect(() => {
    // Debug: mostrar informações do usuário
    console.log('Dashboard - User info:', {
      id: user?.id,
      name: user?.name,
      email: user?.email,
      role: user?.role,
      tenant_id: user?.tenant_id,
      company_id: user?.company_id,
      funding_id: user?.funding_id
    })

    const loadAdmin = async () => {
      const [stats, monthly, top, activity] = await Promise.all([
        dashboardAdminAPI.getStats(),
        dashboardAdminAPI.getMonthly({ months: 12 }),
        dashboardAdminAPI.getTopCompanies({ limit: 10 }),
        dashboardAdminAPI.getRecentActivity({ limit: 10 }),
      ])
      setAdminStats(stats)
      setMonthlyData(monthly)
      setDepartmentStatus([])
      setTopEmployees([])
      setRecentActivity(activity)
    }

    const loadCompany = async () => {
      const [stats, monthly, top, activity] = await Promise.all([
        dashboardCompanyAPI.getStats(),
        dashboardCompanyAPI.getMonthly({ months: 12 }),
        dashboardCompanyAPI.getTopEmployees({ limit: 10 }),
        dashboardCompanyAPI.getRecentActivity({ limit: 10 }),
      ])
      setCompanyStats(stats)
      setMonthlyData(monthly)
      setTopEmployees(top)
      setRecentActivity(activity)
      setDepartmentStatus([])
    }

    const loadFunding = async () => {
      const [stats, monthly, companies, activity] = await Promise.all([
        dashboardFundingAPI.getStats(),
        dashboardFundingAPI.getMonthly({ months: 12 }),
        dashboardFundingAPI.getCompanies({ limit: 10 }),
        dashboardFundingAPI.getRecentActivity({ limit: 10 }),
      ])
      setFundingStats(stats)
      setFundingMonthly(monthly)
      setFundingCompanies(companies)
      setRecentActivity(activity)
      setRiskAlerts([])
    }

    const run = async () => {
      try {
        if (user?.role === 'ADMIN') {
          await loadAdmin()
        } else if (user?.role === 'COMPANY') {
          await loadCompany()
        } else if (user?.role === 'FUNDING') {
          await loadFunding()
        } else {
          // Fallback: tentar carregar dados de company por padrão
          console.warn('Role não reconhecido:', user?.role, '- tentando carregar dados de company')
          await loadCompany()
        }
      } catch (e) {
        console.warn('Erro ao carregar dados do dashboard:', e)
      } finally {
        setLoadingStates({ monthly: false, performance: false, employees: false, activity: false })
        setLastUpdated(new Date())
      }
    }

    if (!user) return
    run()
  }, [user])

  const handleRefresh = async () => {
    setLoadingStates({ monthly: true, performance: true, employees: true, activity: true })
    try {
      if (user?.role === 'ADMIN') {
        const [stats, monthly, activity] = await Promise.all([
          dashboardAdminAPI.getStats(),
          dashboardAdminAPI.getMonthly({ months: 12 }),
          dashboardAdminAPI.getRecentActivity({ limit: 10 }),
        ])
        setAdminStats(stats)
        setMonthlyData(monthly)
        setRecentActivity(activity)
      } else if (user?.role === 'COMPANY') {
        const [stats, monthly, activity] = await Promise.all([
          dashboardCompanyAPI.getStats(),
          dashboardCompanyAPI.getMonthly({ months: 12 }),
          dashboardCompanyAPI.getRecentActivity({ limit: 10 }),
        ])
        setCompanyStats(stats)
        setMonthlyData(monthly)
        setRecentActivity(activity)
      } else if (user?.role === 'FUNDING') {
        const [stats, monthly, companies, activity] = await Promise.all([
          dashboardFundingAPI.getStats(),
          dashboardFundingAPI.getMonthly({ months: 12 }),
          dashboardFundingAPI.getCompanies({ limit: 10 }),
          dashboardFundingAPI.getRecentActivity({ limit: 10 }),
        ])
        setFundingStats(stats)
        setFundingMonthly(monthly)
        setFundingCompanies(companies)
        setRecentActivity(activity)
      } else {
        // Fallback: tentar carregar dados de company por padrão
        console.warn('Role não reconhecido no refresh:', user?.role, '- tentando carregar dados de company')
        const [stats, monthly, activity] = await Promise.all([
          dashboardCompanyAPI.getStats(),
          dashboardCompanyAPI.getMonthly({ months: 12 }),
          dashboardCompanyAPI.getRecentActivity({ limit: 10 }),
        ])
        setCompanyStats(stats)
        setMonthlyData(monthly)
        setRecentActivity(activity)
      }
    } finally {
      setLoadingStates({ monthly: false, performance: false, employees: false, activity: false })
      setLastUpdated(new Date())
    }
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

  useEffect(() => {
    if (!user) {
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
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                  <BarChart3 className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Dashboard
                  </h1>
                  <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                    <Calendar className="w-3 h-3" />
                    Última atualização: {formatLastUpdated(lastUpdated)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button onClick={handleRefresh} variant="outline" size="sm" className="bg-white border-gray-200 hover:bg-gray-50" disabled={Object.values(loadingStates).some(Boolean)}>
                  <RotateCw className={`w-4 h-4 mr-2 ${Object.values(loadingStates).some(Boolean) ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
                <Button size="sm" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Relatório
                </Button>
              </div>
            </div>
          </div>

          {/* Cards dinâmicos por papel */}
          {user.role === 'ADMIN' && (
            <StatsCards roleOverride="ADMIN" admin={adminStats} />
          )}
          {user.role === 'COMPANY' && (
            <StatsCards roleOverride="COMPANY" company={companyStats} />
          )}
          {user.role === 'FUNDING' && (
            <StatsCards roleOverride="FUNDING" funding={fundingStats} />
          )}

          {user.role === 'FUNDING' ? (
            <>
              {fundingStats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Cards já cobertos por StatsCards; esta grade pode ser removida ou mantida como complementar */}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ROIPerformanceChart data={fundingMonthly} />
                <InvestmentReturnChart data={fundingMonthly} />
                <CompanyRiskChart companies={fundingCompanies} />
                <AdvancesVolumeChart data={fundingMonthly} />
                <TopCompaniesChart companies={fundingCompanies} />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MonthlyAdvancesChart data={monthlyData} />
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
                        <span className="text-lg font-bold text-green-600">—</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                          <span className="font-medium text-gray-900">Pendentes</span>
                        </div>
                        <span className="text-lg font-bold text-yellow-600">—</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span className="font-medium text-gray-900">Rejeitados</span>
                        </div>
                        <span className="text-lg font-bold text-red-600">—</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TopEmployees data={topEmployees} />
                <DepartmentStatusChart data={departmentStatus} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <RecentActivity activities={recentActivity} maxItems={5} />
                </div>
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