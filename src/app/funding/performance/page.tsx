'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { useAuthStore } from '@/stores/auth-store'
import { fundingService } from '@/lib/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Calendar,
  Target,
  AlertCircle,
  RotateCw,
  Download,
  Eye,
  BarChart3,
  Building2
} from 'lucide-react'
import { FundingPerformance, InvestmentHistory, MonthlyPerformance } from '@/types'
import { 
  ROIPerformanceChart, 
  InvestmentReturnChart 
} from '@/components/funding/funding-charts'

export default function FundingPerformancePage() {
  const { user } = useAuthStore()
  const router = useRouter()
  
  const [performance, setPerformance] = useState<FundingPerformance | null>(null)
  const [investmentHistory, setInvestmentHistory] = useState<InvestmentHistory[]>([])
  const [monthlyPerformance, setMonthlyPerformance] = useState<MonthlyPerformance[]>([])
  const [loading, setLoading] = useState(true)

  // Verificar permissões
  useEffect(() => {
    if (user && user.role !== 'FUNDING') {
      router.push('/dashboard')
      return
    }
  }, [user, router])

  // Carregar dados
  useEffect(() => {
    loadPerformanceData()
  }, [])

  const loadPerformanceData = async () => {
    setLoading(true)
    try {
      const [
        performanceResponse,
        historyResponse,
        monthlyResponse
      ] = await Promise.all([
        fundingService.getPerformance(),
        fundingService.getInvestmentHistory(),
        fundingService.getMonthlyPerformance()
      ])

      setPerformance(performanceResponse.data)
      setInvestmentHistory(historyResponse.data)
      setMonthlyPerformance(monthlyResponse.data)
    } catch (error) {
      console.error('Erro ao carregar dados de performance:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Concluído</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">Cancelado</Badge>
      default:
        return <Badge variant="secondary">-</Badge>
    }
  }

  const getInvestmentTypeLabel = (type: string) => {
    switch (type) {
      case 'initial_investment':
        return 'Investimento Inicial'
      case 'additional_investment':
        return 'Aporte Adicional'
      case 'reinvestment':
        return 'Reinvestimento'
      case 'withdrawal':
        return 'Retirada'
      default:
        return type
    }
  }

  if (!user || user.role !== 'FUNDING') {
    return null
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-4">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Performance do Investimento
                </h1>
                <p className="text-gray-600 text-sm">
                  Acompanhe o desempenho e retorno dos seus investimentos
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={loadPerformanceData}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
              <Button size="sm" className="bg-gradient-to-r from-green-600 to-emerald-600">
                <Download className="w-4 h-4 mr-2" />
                Exportar Relatório
              </Button>
            </div>
          </div>

          {/* Métricas Principais */}
          {performance && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200/50 shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                      +{performance.roi.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">ROI Total</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {performance.roi.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Retorno: {formatCurrency(performance.totalReturned - performance.totalInvested)}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/50 shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                      Investido
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Total Investido</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(performance.totalInvested)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Retornado: {formatCurrency(performance.totalReturned)}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200/50 shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                      Mensal
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Retorno Mensal</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(performance.monthlyReturn)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Projeção anual: {formatCurrency(performance.projectedAnnualReturn)}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/50 shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                      {performance.defaultRate.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Taxa de Inadimplência</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {performance.defaultRate.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {performance.activeAdvances} adiantamentos ativos
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Gráficos de Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ROIPerformanceChart data={monthlyPerformance} />
            <InvestmentReturnChart data={monthlyPerformance} />
          </div>

          {/* Histórico de Investimentos */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Histórico de Investimentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-white/60 rounded-lg border border-gray-200/50 animate-pulse">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                        <div className="space-y-2">
                          <div className="w-32 h-4 bg-gray-300 rounded"></div>
                          <div className="w-24 h-3 bg-gray-300 rounded"></div>
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <div className="w-20 h-4 bg-gray-300 rounded"></div>
                        <div className="w-16 h-3 bg-gray-300 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {investmentHistory.map((investment) => (
                    <div key={investment.id} className="flex items-center justify-between p-4 bg-white/60 rounded-lg border border-gray-200/50 hover:bg-white/80 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          investment.type === 'withdrawal' ? 'bg-red-100' : 'bg-green-100'
                        }`}>
                          {investment.type === 'withdrawal' ? (
                            <TrendingDown className={`w-5 h-5 ${
                              investment.type === 'withdrawal' ? 'text-red-500' : 'text-green-500'
                            }`} />
                          ) : (
                            <TrendingUp className="w-5 h-5 text-green-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {getInvestmentTypeLabel(investment.type)}
                          </p>
                          <p className="text-sm text-gray-600">
                            {formatDate(investment.date)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {investment.description}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          investment.type === 'withdrawal' ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {investment.type === 'withdrawal' ? '-' : '+'}{formatCurrency(investment.amount)}
                        </p>
                        {getStatusBadge(investment.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resumo de Performance */}
          {performance && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-green-500" />
                    Metas e Objetivos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Meta de ROI Anual</span>
                        <span className="font-medium text-gray-900">6.0%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${Math.min((performance.roi / 6.0) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Atual: {performance.roi.toFixed(1)}% ({performance.roi >= 6.0 ? 'Meta atingida' : 'Abaixo da meta'})
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Meta de Inadimplência</span>
                        <span className="font-medium text-gray-900">{'<'} 3.0%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            performance.defaultRate <= 3.0 ? 'bg-green-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min((performance.defaultRate / 3.0) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Atual: {performance.defaultRate.toFixed(1)}% ({performance.defaultRate <= 3.0 ? 'Dentro da meta' : 'Acima da meta'})
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                    Estatísticas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Adiantamentos Ativos</span>
                      <span className="font-medium text-gray-900">{performance.activeAdvances}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Adiantamentos Concluídos</span>
                      <span className="font-medium text-gray-900">{performance.completedAdvances}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Taxa de Sucesso</span>
                      <span className="font-medium text-green-600">
                        {((performance.completedAdvances / (performance.completedAdvances + performance.activeAdvances)) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Retorno Médio Mensal</span>
                      <span className="font-medium text-gray-900">{formatCurrency(performance.monthlyReturn)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Eye className="w-5 h-5 text-purple-500" />
                    Ações Rápidas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      className="w-full justify-start bg-white/60 border-white/40 hover:bg-white/80" 
                      variant="outline"
                      onClick={() => router.push('/funding/companies')}
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      Ver Empresas Financiadas
                    </Button>
                    <Button 
                      className="w-full justify-start bg-white/60 border-white/40 hover:bg-white/80" 
                      variant="outline"
                      onClick={() => router.push('/funding/analytics')}
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Analytics Detalhado
                    </Button>
                    <Button 
                      className="w-full justify-start bg-white/60 border-white/40 hover:bg-white/80" 
                      variant="outline"
                      onClick={() => router.push('/advances')}
                    >
                      <DollarSign className="w-4 h-4 mr-2" />
                      Adiantamentos
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
} 