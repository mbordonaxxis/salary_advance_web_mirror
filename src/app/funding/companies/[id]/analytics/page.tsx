'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { fundingService } from '@/lib/client'
import { FundingCompany } from '@/types'
import { 
  ArrowLeft,
  Building2, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  DollarSign,
  BarChart3,
  Users,
  AlertTriangle,
  Activity,
  PieChart,
  LineChart
} from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function FundingCompanyAnalyticsPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [company, setCompany] = useState<FundingCompany | null>(null)
  const [loading, setLoading] = useState(true)

  // Verificar permissões
  useEffect(() => {
    if (user && user.role !== 'FUNDING') {
      router.push('/dashboard')
      return
    }
  }, [user, router])

  // Carregar dados da empresa
  useEffect(() => {
    if (params.id) {
      loadCompanyDetails(params.id as string)
    }
  }, [params.id])

  const loadCompanyDetails = async (companyId: string) => {
    setLoading(true)
    try {
      const response = await fundingService.getCompanies({})
      const company = response.data.find((c: any) => c.id === companyId)
      if (company) {
        setCompany(company)
      } else {
        toast.error('Empresa não encontrada')
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes da empresa:', error)
      toast.error('Erro ao carregar detalhes da empresa')
    } finally {
      setLoading(false)
    }
  }

  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return <Badge className="bg-green-100 text-green-800">Baixo Risco</Badge>
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800">Médio Risco</Badge>
      case 'high':
        return <Badge className="bg-red-100 text-red-800">Alto Risco</Badge>
      default:
        return <Badge variant="secondary">-</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Ativo</Badge>
      case 'warning':
        return <Badge className="bg-orange-100 text-orange-800">Atenção</Badge>
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800">Inativo</Badge>
      default:
        return <Badge variant="secondary">-</Badge>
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

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-64 bg-gray-300 rounded"></div>
                <div className="h-64 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!company) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Empresa não encontrada</h3>
              <p className="text-gray-600 mb-4">A empresa solicitada não foi encontrada.</p>
              <Button onClick={() => router.back()}>Voltar</Button>
            </div>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="hover:bg-gray-100"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics - {company.name}</h1>
                <p className="text-gray-600">Análise detalhada de performance e métricas</p>
              </div>
            </div>
            <div className="flex gap-2">
              {getStatusBadge(company.status)}
              {getRiskBadge(company.riskLevel)}
            </div>
          </div>

          {/* Métricas Principais */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">ROI Total</p>
                    <p className={`text-2xl font-bold ${
                      company.roi >= 5 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {company.roi.toFixed(1)}%
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Volume Total</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(company.totalAmount)}</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Adiantamentos</p>
                    <p className="text-2xl font-bold text-gray-900">{company.totalAdvances}</p>
                  </div>
                  <Users className="w-8 h-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Inadimplência</p>
                    <p className={`text-2xl font-bold ${
                      company.defaultRate <= 2 ? 'text-green-600' :
                      company.defaultRate <= 5 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {company.defaultRate.toFixed(1)}%
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gráficos e Análises */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Performance Mensal */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="w-5 h-5 text-blue-600" />
                  Performance Mensal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Crescimento</span>
                    <span className="text-sm font-medium text-green-600">+12.5%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                  <div className="text-xs text-gray-500">
                    Baseado nos últimos 6 meses
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Distribuição de Risco */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-purple-600" />
                  Distribuição de Risco
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Baixo Risco</span>
                    <span className="text-sm font-medium text-green-600">65%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '65%' }}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Médio Risco</span>
                    <span className="text-sm font-medium text-yellow-600">25%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Alto Risco</span>
                    <span className="text-sm font-medium text-red-600">10%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: '10%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Análise Detalhada */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tendências */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  Tendências
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">ROI</span>
                  <span className="text-sm font-medium text-green-600">↗ +2.3%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Volume</span>
                  <span className="text-sm font-medium text-blue-600">↗ +8.7%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Inadimplência</span>
                  <span className="text-sm font-medium text-green-600">↘ -1.2%</span>
                </div>
              </CardContent>
            </Card>

            {/* Atividade Recente */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  Atividade Recente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Último Adiantamento</span>
                  <span className="text-sm font-medium text-gray-900">{formatDate(company.lastAdvance)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Ticket Médio</span>
                  <span className="text-sm font-medium text-gray-900">{formatCurrency(company.averageTicket)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Frequência</span>
                  <span className="text-sm font-medium text-gray-900">2.3/mês</span>
                </div>
              </CardContent>
            </Card>

            {/* Recomendações */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-purple-600" />
                  Recomendações
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-600">
                  <p className="font-medium text-green-600 mb-1">✓ Performance Excelente</p>
                  <p className="text-xs">ROI acima da média do mercado</p>
                </div>
                <div className="text-sm text-gray-600">
                  <p className="font-medium text-blue-600 mb-1">📈 Aumentar Exposição</p>
                  <p className="text-xs">Considerar aumentar limite de crédito</p>
                </div>
                <div className="text-sm text-gray-600">
                  <p className="font-medium text-green-600 mb-1">🛡️ Risco Controlado</p>
                  <p className="text-xs">Taxa de inadimplência saudável</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
} 