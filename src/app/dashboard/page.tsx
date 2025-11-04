'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { fundingDashboardAPI, dashboardCompanyAPI, dashboardAdminAPI, providersAPI, tokenManager } from '@/lib/api'
import { formatCNPJ, formatPhone } from '@/lib/utils'
import MainLayout from '@/components/layout/main-layout'
import { 
  TrendingUp, 
  DollarSign, 
  Building2, 
  BarChart3,
  RefreshCw,
  Users,
  CheckCircle,
  Clock,
  FileText,
  CreditCard,
  Wallet,
  PieChart,
  Calendar,
  Upload,
  Zap,
  Code,
  Activity,
  Handshake
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell } from 'recharts'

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

interface CompanyDashboardData {
  // 🔝 Visão Geral (KPIs em destaque)
  total_adiantado_mes: number
  solicitacoes_mes: number
  ticket_medio: number
  adocao_beneficio: number
  funcionarios_ativos: number

  // 📈 Evolução e Tendência
  evolucao_mensal_solicitacoes: Array<{
    mes: string
    quantidade: number
    valor: number
  }>
  evolucao_mensal_valores: Array<{
    mes: string
    quantidade: number
    valor: number
  }>

  // 📊 Distribuição de Valores
  ticket_medio_historico: Array<{
    mes: string
    ticket_medio: number
  }> | null
  distribuicao_faixas: {
    ate_200: { percentual: number; solicitacoes: number }
    de_200_a_500: { percentual: number; solicitacoes: number }
    acima_500: { percentual: number; solicitacoes: number }
  }

  // 📅 Sazonalidade e Padrões
  dias_mes_solicitacoes: Array<{
    dia: number
    solicitacoes: number
  }>
  sazonalidade_anual: Array<{
    mes: string
    volume: number
  }> | null

  // 📌 Indicadores de Adoção
  frequencia_uso: number
  tendencia_adesao: Array<{
    mes: string
    funcionarios: number
    percentual: number
  }>
}

interface AdminDashboardData {
  // 🔝 Visão Geral (KPIs em destaque)
  receita_total_mes: number
  receita_acumulada_ano: number
  total_adiantamentos_mes: {
    volume: number
    quantidade: number
  }
  saldo_total_aberto: number
  companies_ativas: number
  fundings_ativos: number

  // 💵 Receita e Performance
  distribuicao_receita: Array<{
    empresa: string
    receita: number
    percentual: number
  }>
  evolucao_receita_mensal: Array<{
    mes: string
    receita: number
  }>
  ticket_medio_tarifa: {
    atual: number
    historico: Array<{
      mes: string
      ticket_medio: number
    }>
  }

  // 🏢 Companies (empresas clientes)
  top5_empresas_volume: Array<{
    empresa: string
    volume: number
    percentual: number
  }>
  adocao_media_funcionarios: number
  evolucao_uso_empresa: Array<{
    empresa: string
    mes: string
    funcionarios_ativos: number
    funcionarios_que_usaram: number
    percentual: number
  }>

  // 💰 Fundings (investidores)
  exposicao_por_funding: Array<{
    funding: string
    alocado: number
    percentual: number
  }>
  top_fundings_volume: Array<{
    funding: string
    volume_movimentado: number
    percentual: number
  }>
  fluxo_capital_funding: Array<{
    funding: string
    capital_injetado: number
    retorno_mes: number
    saldo: number
  }>

  // 📈 Dinâmica Geral do Sistema
  volume_adiantamentos_tempo: Array<{
    mes: string
    quantidade: number
    valor: number
  }>
  sazonalidade_sistema: Array<{
    mes: string
    volume: number
    quantidade: number
  }>
  concentracao_risco: Array<{
    categoria: string
    percentual: number
    valor: number
  }>
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      let data
      switch (user?.role) {
        case 'FUNDING':
          data = await fundingDashboardAPI.getDashboard()
          break
        case 'COMPANY':
          data = await dashboardCompanyAPI.getStats()
          break
        case 'ADMIN':
          try {
            const [stats, monthly, topCompanies, recentActivity] = await Promise.all([
              dashboardAdminAPI.getStats(),
              dashboardAdminAPI.getMonthly({ months: 12 }),
              dashboardAdminAPI.getTopCompanies({ limit: 10 }),
              dashboardAdminAPI.getRecentActivity({ limit: 50 })
            ])
            
            // Tentar buscar dados de funding separadamente para não quebrar se falhar
            let fundingStats = null
            let fundingCompanies = []
            
            try {
              fundingStats = await fundingDashboardAPI.getStats()
            } catch (error) {
              console.warn('Erro ao buscar dados de funding stats:', error)
            }
            
            try {
              fundingCompanies = await fundingDashboardAPI.getCompanies()
            } catch (error) {
              console.warn('Erro ao buscar dados de funding companies:', error)
            }
            
            data = {
              stats,
              monthly,
              topCompanies,
              recentActivity,
              fundingStats,
              fundingCompanies
            }
          } catch (error) {
            console.error('Erro ao carregar dados do dashboard:', error)
            throw error
          }
          break
        case 'PROVIDER':
          try {
            // Buscar provider_id do token de várias formas
            let providerId = user?.provider_id
            
            // Se não tiver no user, tentar decodificar o token diretamente
            if (!providerId) {
              try {
                const token = tokenManager.getToken()
                if (token) {
                  const parts = token.split('.')
                  if (parts.length === 3) {
                    // Decodificar base64 com padding correto
                    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
                    // Adicionar padding se necessário
                    while (base64.length % 4) {
                      base64 += '='
                    }
                    const payload = JSON.parse(atob(base64))
                    providerId = payload.provider_id
                  }
                }
              } catch (e) {
                console.warn('Erro ao decodificar token para obter provider_id:', e)
              }
            }
            
            if (!providerId) {
              // Última tentativa: buscar o provider via listagem (provider user só vê o próprio)
              const providersResponse = await providersAPI.list()
              const providers = providersResponse.data?.items || providersResponse.data || providersResponse
              if (Array.isArray(providers) && providers.length > 0) {
                providerId = providers[0].id
              }
            }
            
            if (!providerId) {
              throw new Error('Provider ID não encontrado. Faça logout e login novamente.')
            }
            
            const [provider, companies] = await Promise.all([
              providersAPI.get(providerId),
              providersAPI.getCompanies(providerId)
            ])
            
            data = {
              provider: provider.data || provider,
              companies: companies.data || companies,
              totalCompanies: Array.isArray(companies.data || companies) ? (companies.data || companies).length : 0
            }
          } catch (error) {
            console.error('Erro ao carregar dados do dashboard do provider:', error)
            throw error
          }
          break
        default:
          throw new Error('Role não suportado')
      }
      
      setDashboardData(data)
    } catch (err) {
      console.error('Erro ao carregar dados do dashboard:', err)
      setError('Erro ao carregar dados do dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      loadDashboardData()
    }
  }, [user])

  const formatMoney = (value: number | undefined | null) => {
    if (value === undefined || value === null || isNaN(value)) {
      return 'R$ 0,00'
    }
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatPercent = (value: number | undefined | null) => {
    if (value === undefined || value === null || isNaN(value)) {
      return '0.00%'
    }
    return `${value.toFixed(2)}%`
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

  // Renderizar dashboard baseado no role
  switch (user?.role) {
    case 'FUNDING':
      return (
        <MainLayout>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
            {/* Background Pattern */}
            <div 
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e2e8f0' fill-opacity='0.3'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
              }}
            ></div>
            
            <div className="relative z-10 p-6 space-y-8">
              {/* Header Section */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl shadow-blue-500/5 p-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></div>
                      <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Funding</h1>
                    </div>
                    <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                      Visão geral dos investimentos, performance e distribuição de capital
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={loadDashboardData}
                      disabled={loading}
                      className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                      Atualizar
                    </Button>
                  </div>
                </div>
              </div>

              {/* 🔝 Visão Geral (KPIs em destaque) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium">ROI Total</p>
                        <p className="text-2xl font-bold">{formatPercent(dashboardData.roi_total)}</p>
                        <p className="text-blue-100 text-xs mt-1">
                          Retorno sobre investimento
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100 text-sm font-medium">Total Adiantado</p>
                        <p className="text-2xl font-bold">{formatMoney(dashboardData.total_adiantado_mes)}</p>
                        <p className="text-green-100 text-xs mt-1">
                          No mês atual
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <DollarSign className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm font-medium">Saldo em Aberto</p>
                        <p className="text-2xl font-bold">{formatMoney(dashboardData.saldo_em_aberto)}</p>
                        <p className="text-purple-100 text-xs mt-1">
                          Adiantamentos ativos
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <CreditCard className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm font-medium">Taxas Totais</p>
                        <p className="text-2xl font-bold">{formatMoney(dashboardData.taxas_totais_mes)}</p>
                        <p className="text-orange-100 text-xs mt-1">
                          Receita do mês
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Wallet className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 📊 Exposição e Concentração */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-purple-600" />
                      Exposição por Empresa
                    </CardTitle>
                    <CardDescription>Distribuição do capital por empresa</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.exposicao_por_empresa?.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border border-purple-100">
                          <span className="text-sm font-medium text-gray-700">{item.empresa}</span>
                          <div className="text-right">
                            <div className="text-sm font-bold text-purple-600">{formatPercent(item.percentual)}</div>
                            <div className="text-xs text-muted-foreground">{formatMoney(item.valor)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      Top 5 Empresas Mais Rentáveis
                    </CardTitle>
                    <CardDescription>Empresas com melhor ROI</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.top5_empresas_rentaveis?.map((item: any, index: number) => (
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-blue-600" />
                      Ticket Médio por Empresa
                    </CardTitle>
                    <CardDescription>Valor médio por adiantamento</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.ticket_medio_por_empresa?.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
                          <span className="text-sm font-medium text-gray-700">{item.empresa}</span>
                          <div className="text-right">
                            <div className="text-sm font-bold text-blue-600">{formatMoney(item.ticket_medio)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-600" />
                      Frequência de Uso
                    </CardTitle>
                    <CardDescription>Percentual de funcionários que usaram o benefício</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.frequencia_uso?.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
                          <span className="text-sm font-medium text-gray-700">{item.empresa}</span>
                          <div className="text-right">
                            <div className="text-sm font-bold text-indigo-600">{formatPercent(item.percentual)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 📈 Dinâmica Temporal */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-emerald-600" />
                      Volume Mensal
                    </CardTitle>
                    <CardDescription>Evolução do volume de adiantamentos</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={dashboardData.volume_mensal}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mes" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatMoney(Number(value))} />
                        <Line type="monotone" dataKey="valor" stroke="#10b981" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="w-5 h-5 text-amber-600" />
                      Fluxo de Caixa
                    </CardTitle>
                    <CardDescription>Entradas vs Saídas</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                        <span className="text-sm font-medium text-gray-700">Entradas</span>
                        <div className="text-right">
                          <div className="text-sm font-bold text-green-600">{formatMoney(dashboardData.fluxo_caixa?.entradas || 0)}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-lg border border-red-100">
                        <span className="text-sm font-medium text-gray-700">Saídas</span>
                        <div className="text-right">
                          <div className="text-sm font-bold text-red-600">{formatMoney(dashboardData.fluxo_caixa?.saidas || 0)}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 📅 Sazonalidade */}
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-violet-600" />
                    Sazonalidade Anual
                  </CardTitle>
                  <CardDescription>Padrões sazonais de volume</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dashboardData.sazonalidade}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatMoney(Number(value))} />
                      <Bar dataKey="volume" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        </MainLayout>
      )

    case 'COMPANY':
      return (
        <MainLayout>
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard da Empresa</h1>
                <p className="text-gray-600">Visão geral do uso do benefício de adiantamento salarial</p>
              </div>
              <Button onClick={loadDashboardData} variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Atualizar
              </Button>
            </div>

            {/* 🔝 Visão Geral (KPIs em destaque) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Total Adiantado no Mês</p>
                      <p className="text-2xl font-bold">{formatMoney(dashboardData.total_adiantado_mes)}</p>
                      <p className="text-blue-100 text-xs mt-1">
                        {dashboardData.solicitacoes_mes} solicitações
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">Solicitações no Mês</p>
                      <p className="text-2xl font-bold">{dashboardData.solicitacoes_mes}</p>
                      <p className="text-green-100 text-xs mt-1">
                        {dashboardData.funcionarios_ativos > 0 ? 
                          `${((dashboardData.solicitacoes_mes / dashboardData.funcionarios_ativos) * 100).toFixed(1)}% dos funcionários` : 
                          'Funcionários ativos'
                        }
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium">Ticket Médio</p>
                      <p className="text-2xl font-bold">
                        {formatMoney(dashboardData.ticket_medio)}
                      </p>
                      <p className="text-purple-100 text-xs mt-1">
                        Por solicitação
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <BarChart3 className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">Adoção do Benefício</p>
                      <p className="text-2xl font-bold">
                        {formatPercent(dashboardData.adocao_beneficio)}
                      </p>
                      <p className="text-orange-100 text-xs mt-1">
                        Dos funcionários ativos
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 📈 Evolução e Tendência */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Evolução Mensal - Solicitações
                  </CardTitle>
                  <CardDescription>Número de solicitações por mês</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboardData.evolucao_mensal_solicitacoes}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mes" />
                        <YAxis />
                        <Tooltip formatter={(value) => [value, 'Solicitações']} />
                        <Line type="monotone" dataKey="quantidade" stroke="#3b82f6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    Evolução Mensal - Valores
                  </CardTitle>
                  <CardDescription>Valor total adiantado por mês</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboardData.evolucao_mensal_valores}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mes" />
                        <YAxis />
                        <Tooltip formatter={(value) => [formatMoney(value as number), 'Valor']} />
                        <Line type="monotone" dataKey="valor" stroke="#10b981" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    Ticket Médio por Mês
                  </CardTitle>
                  <CardDescription>Histórico do valor médio por solicitação</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    {dashboardData.ticket_medio_historico && dashboardData.ticket_medio_historico.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dashboardData.ticket_medio_historico}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="mes" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatMoney(value as number), 'Ticket Médio']} />
                          <Bar dataKey="ticket_medio" fill="#8b5cf6" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-500">Sem dados históricos</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 📊 Distribuição de Valores */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-orange-600" />
                    Distribuição por Faixas
                  </CardTitle>
                  <CardDescription>Adiantamentos por faixas de valor</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-700">Até R$ 200</span>
                      <div className="text-right">
                        <div className="text-sm font-bold text-blue-600">{formatPercent(dashboardData.distribuicao_faixas?.ate_200?.percentual || 0)}</div>
                        <div className="text-xs text-gray-500">{dashboardData.distribuicao_faixas?.ate_200?.solicitacoes || 0} solicitações</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-700">R$ 200 - R$ 500</span>
                      <div className="text-right">
                        <div className="text-sm font-bold text-green-600">{formatPercent(dashboardData.distribuicao_faixas?.de_200_a_500?.percentual || 0)}</div>
                        <div className="text-xs text-gray-500">{dashboardData.distribuicao_faixas?.de_200_a_500?.solicitacoes || 0} solicitações</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-700">Acima de R$ 500</span>
                      <div className="text-right">
                        <div className="text-sm font-bold text-orange-600">{formatPercent(dashboardData.distribuicao_faixas?.acima_500?.percentual || 0)}</div>
                        <div className="text-xs text-gray-500">{dashboardData.distribuicao_faixas?.acima_500?.solicitacoes || 0} solicitações</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                    Dias do Mês com Mais Solicitações
                  </CardTitle>
                  <CardDescription>Padrão de solicitações ao longo do mês</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dashboardData.dias_mes_solicitacoes}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="dia" />
                        <YAxis />
                        <Tooltip formatter={(value) => [value, 'Solicitações']} />
                        <Bar dataKey="solicitacoes" fill="#6366f1" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-red-600" />
                    Sazonalidade Anual
                  </CardTitle>
                  <CardDescription>Padrões ao longo do ano</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    {dashboardData.sazonalidade_anual && dashboardData.sazonalidade_anual.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={dashboardData.sazonalidade_anual}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="mes" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatMoney(value as number), 'Volume']} />
                          <Line type="monotone" dataKey="volume" stroke="#ef4444" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-500">Sem dados de sazonalidade</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 📌 Indicadores de Adoção */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-600" />
                    Frequência de Uso
                  </CardTitle>
                  <CardDescription>Média de solicitações por funcionário</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Média por Funcionário</p>
                        <p className="text-xs text-gray-500">Que utilizou o benefício</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-600">
                          {typeof dashboardData.frequencia_uso === 'number' ? dashboardData.frequencia_uso.toFixed(1) : '0.0'}
                        </div>
                        <div className="text-xs text-gray-500">solicitações</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Funcionários Ativos</p>
                        <p className="text-xs text-gray-500">Total na empresa</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-600">{dashboardData.funcionarios_ativos}</div>
                        <div className="text-xs text-gray-500">colaboradores</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                    Tendência de Adesão
                  </CardTitle>
                  <CardDescription>Evolução do engajamento com o benefício</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboardData.tendencia_adesao}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mes" />
                        <YAxis />
                        <Tooltip formatter={(value) => [value, 'Funcionários']} />
                        <Line type="monotone" dataKey="funcionarios" stroke="#8b5cf6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-cyan-600" />
                    Gráfico de Pizza - Adoção
                  </CardTitle>
                  <CardDescription>Distribuição da adoção do benefício</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={[
                            { name: 'Usaram o benefício', value: dashboardData.solicitacoes_mes, color: '#06b6d4' },
                            { name: 'Não usaram', value: Math.max(0, dashboardData.funcionarios_ativos - dashboardData.solicitacoes_mes), color: '#e5e7eb' }
                          ]}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                        >
                          {[
                            { name: 'Usaram o benefício', value: dashboardData.solicitacoes_mes, color: '#06b6d4' },
                            { name: 'Não usaram', value: Math.max(0, dashboardData.funcionarios_ativos - dashboardData.solicitacoes_mes), color: '#e5e7eb' }
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [value, 'Funcionários']} />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </MainLayout>
      )

    case 'ADMIN':
      return (
        <MainLayout>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
            {/* Background Pattern */}
            <div 
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e2e8f0' fill-opacity='0.3'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
              }}
            ></div>
            
            <div className="relative z-10 p-6 space-y-8">
              {/* Header Section */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl shadow-blue-500/5 p-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-8 bg-gradient-to-b from-red-500 to-pink-600 rounded-full"></div>
                      <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Axxis</h1>
                    </div>
                    <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                      Visão geral do sistema como administradora - receita, performance e saúde do ecossistema
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={loadDashboardData}
                      disabled={loading}
                      className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                      Atualizar
                    </Button>
                  </div>
                </div>
              </div>

              {/* 🔝 Visão Geral (KPIs em destaque) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100 text-sm font-medium">Receita Total Mês</p>
                        <p className="text-2xl font-bold">{formatMoney(dashboardData.stats?.total_fees || 0)}</p>
                        <p className="text-green-100 text-xs mt-1">
                          Tarifas do mês atual
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <DollarSign className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium">Receita Acumulada Ano</p>
                        <p className="text-2xl font-bold">{formatMoney(dashboardData.stats?.total_amount || 0)}</p>
                        <p className="text-blue-100 text-xs mt-1">
                          Total do ano atual
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm font-medium">Total Adiantamentos Mês</p>
                        <p className="text-2xl font-bold">{formatMoney(dashboardData.stats?.total_amount || 0)}</p>
                        <p className="text-purple-100 text-xs mt-1">
                          {dashboardData.stats?.advances || 0} solicitações
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <CreditCard className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm font-medium">Saldo Total Aberto</p>
                        <p className="text-2xl font-bold">{formatMoney(dashboardData.stats?.total_amount || 0)}</p>
                        <p className="text-orange-100 text-xs mt-1">
                          Capital em circulação
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Wallet className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-indigo-100 text-sm font-medium">Companies Ativas</p>
                        <p className="text-2xl font-bold">{dashboardData.stats?.companies || 0}</p>
                        <p className="text-indigo-100 text-xs mt-1">
                          Empresas clientes
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Building2 className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-pink-500 to-pink-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-pink-100 text-sm font-medium">Fundings Ativos</p>
                        <p className="text-2xl font-bold">{dashboardData.stats?.employees || 0}</p>
                        <p className="text-pink-100 text-xs mt-1">
                          Investidores ativos
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Users className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 💵 Receita e Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-indigo-600" />
                      Distribuição de Receita por Empresa
                    </CardTitle>
                    <CardDescription>Receita total por empresa</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.distribuicao_receita?.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
                          <span className="text-sm font-medium text-gray-700">{item.empresa}</span>
                          <div className="text-right">
                            <div className="text-sm font-bold text-indigo-600">{formatMoney(item.receita)}</div>
                            <div className="text-xs text-muted-foreground">{formatPercent(item.percentual)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                      Evolução de Receita Mensal
                    </CardTitle>
                    <CardDescription>Receita acumulada ao longo do ano</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {dashboardData.monthly && Array.isArray(dashboardData.monthly) && dashboardData.monthly.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={dashboardData.monthly}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatMoney(value as number), 'Receita']} />
                          <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-[300px] text-gray-500">
                        Nenhum dado disponível
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* 🏢 Companies (empresas clientes) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-blue-600" />
                      Top 5 Empresas por Volume
                    </CardTitle>
                    <CardDescription>Volume total de adiantamentos por empresa</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.topCompanies && dashboardData.topCompanies.length > 0 ? (
                        dashboardData.topCompanies.map((item: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
                            <span className="text-sm font-medium text-gray-700">{item.name}</span>
                            <div className="text-right">
                              <div className="text-sm font-bold text-blue-600">{formatMoney(item.amount)}</div>
                              <div className="text-xs text-muted-foreground">{item.advances} adiantamentos</div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <p>Nenhum dado disponível</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-green-600" />
                      Taxa de Aprovação
                    </CardTitle>
                    <CardDescription>Percentual de adiantamentos aprovados</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-green-600 mb-2">
                        {formatPercent(dashboardData.stats?.approval_rate || 0)}
                      </div>
                      <p className="text-sm text-gray-600">
                        {dashboardData.stats?.approval_rate || 0}% dos adiantamentos são aprovados
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 💰 Fundings (investidores) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-purple-600" />
                      Exposição por Funding
                    </CardTitle>
                    <CardDescription>Capital alocado por investidor</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.fundingCompanies && dashboardData.fundingCompanies.length > 0 ? (
                        dashboardData.fundingCompanies.map((item: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border border-purple-100">
                            <span className="text-sm font-medium text-gray-700">{item.name}</span>
                            <div className="text-right">
                              <div className="text-sm font-bold text-purple-600">{formatMoney(item.amount)}</div>
                              <div className="text-xs text-muted-foreground">{item.advances} adiantamentos</div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <p>Nenhum dado disponível</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                      Top Fundings por Volume
                    </CardTitle>
                    <CardDescription>Volume total movimentado por investidor</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.fundingCompanies && dashboardData.fundingCompanies.length > 0 ? (
                        dashboardData.fundingCompanies.map((item: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                            <span className="text-sm font-medium text-gray-700">{item.name}</span>
                            <div className="text-right">
                              <div className="text-sm font-bold text-green-600">{formatMoney(item.amount)}</div>
                              <div className="text-xs text-muted-foreground">{item.advances} adiantamentos</div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <p>Nenhum dado disponível</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 📈 Dinâmica Geral do Sistema */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      Volume de Adiantamentos no Tempo
                    </CardTitle>
                    <CardDescription>Evolução do volume de adiantamentos</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {dashboardData.monthly && Array.isArray(dashboardData.monthly) && dashboardData.monthly.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={dashboardData.monthly}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatMoney(value as number), 'Valor']} />
                          <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>Nenhum dado disponível</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-violet-600" />
                      Sazonalidade do Sistema
                    </CardTitle>
                    <CardDescription>Volume e quantidade de adiantamentos por mês</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {dashboardData.monthly && Array.isArray(dashboardData.monthly) && dashboardData.monthly.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={dashboardData.monthly}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatMoney(value as number), 'Volume']} />
                          <Bar dataKey="amount" fill="#8b5cf6" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>Nenhum dado disponível</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* 📊 Atividades Recentes */}
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-orange-600" />
                    Atividades Recentes
                  </CardTitle>
                  <CardDescription>Últimas atividades do sistema</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {dashboardData.recentActivity && dashboardData.recentActivity.length > 0 ? (
                      dashboardData.recentActivity.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border border-orange-100">
                          <div>
                            <span className="text-sm font-medium text-gray-700">{item.message}</span>
                            <div className="text-xs text-muted-foreground">
                              {item.type === 'advance' ? 'Adiantamento' : 
                               item.type === 'cnab' ? 'CNAB' : 
                               item.type === 'import' ? 'Importação' : 
                               item.type === 'payroll' ? 'Folha' : 'Sistema'}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-orange-600">
                              {item.entity === 'created' ? 'Criado' :
                               item.entity === 'paid' ? 'Pago' :
                               item.entity === 'settled' ? 'Liquidado' :
                               item.entity === 'uploaded' ? 'Enviado' :
                               item.entity === 'processed' ? 'Processado' :
                               item.entity === 'failed' ? 'Falhou' :
                               item.entity}
                            </div>
                            <div className="text-xs text-muted-foreground">{item.created_at}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>Nenhuma atividade recente</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </MainLayout>
      )

    case 'PROVIDER':
      const providerData = dashboardData as any
      const provider = providerData?.provider
      const companies = providerData?.companies || []
      const totalCompanies = providerData?.totalCompanies || 0
      
      const formatMoney = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }).format(value)
      }
      
      return (
        <MainLayout>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Dashboard Provider</h1>
                  <p className="text-gray-600 mt-1">Visão geral do seu provider</p>
                </div>
                <Button onClick={loadDashboardData} variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Atualizar
                </Button>
              </div>

              {/* Cards de Estatísticas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm font-medium">Status</p>
                        <p className="text-2xl font-bold capitalize">{provider?.status || 'N/A'}</p>
                        <p className="text-purple-100 text-xs mt-1">Status do provider</p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Activity className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium">Empresas Associadas</p>
                        <p className="text-2xl font-bold">{totalCompanies}</p>
                        <p className="text-blue-100 text-xs mt-1">Total de empresas</p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Building2 className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-indigo-100 text-sm font-medium">Código</p>
                        <p className="text-2xl font-bold">{provider?.code || 'N/A'}</p>
                        <p className="text-indigo-100 text-xs mt-1">Código do provider</p>
                      </div>
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Code className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Informações do Provider */}
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Handshake className="w-5 h-5 text-purple-600" />
                    Informações do Provider
                  </CardTitle>
                  <CardDescription>Detalhes do seu provider</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-sm">
                      <p className="text-sm font-medium text-gray-600 mb-1">Nome</p>
                      <p className="text-lg font-semibold text-gray-900">{provider?.name || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg shadow-sm">
                      <p className="text-sm font-medium text-gray-600 mb-1">Email</p>
                      <p className="text-lg font-semibold text-gray-900">{provider?.email || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg shadow-sm">
                      <p className="text-sm font-medium text-gray-600 mb-1">CNPJ</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {provider?.document ? formatCNPJ(provider.document) : 'N/A'}
                      </p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg shadow-sm">
                      <p className="text-sm font-medium text-gray-600 mb-1">Telefone</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {provider?.phone ? formatPhone(provider.phone) : 'N/A'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Empresas Associadas */}
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    Empresas Associadas
                  </CardTitle>
                  <CardDescription>Lista de empresas vinculadas ao provider</CardDescription>
                </CardHeader>
                <CardContent>
                  {companies.length > 0 ? (
                    <div className="space-y-3">
                      {companies.map((company: any) => (
                        <div key={company.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100 hover:shadow-md transition-shadow">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{company.name}</p>
                            <p className="text-sm text-gray-600 mt-1">{company.company_code || company.cnpj}</p>
                          </div>
                          <div className="text-right">
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-1">
                              Comissão: {company.provider_commission_percentage || 0}%
                            </Badge>
                            {company.provider_associated_at && (
                              <p className="text-xs text-gray-500 mt-1">
                                Associada em: {new Date(company.provider_associated_at).toLocaleDateString('pt-BR')}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 font-medium">Nenhuma empresa associada ainda</p>
                      <p className="text-sm text-gray-400 mt-1">As empresas associadas aparecerão aqui</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </MainLayout>
      )

    default:
      return (
        <MainLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Dashboard não disponível para este perfil</p>
          </div>
        </MainLayout>
      )
  }
} 