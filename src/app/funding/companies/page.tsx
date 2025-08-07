'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { useAuthStore } from '@/stores/auth-store'
import { mockAPI } from '@/lib/mock-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  Building2, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Search,
  Filter,
  Eye,
  Calendar,
  DollarSign,
  BarChart3,
  RotateCw
} from 'lucide-react'
import { FundingCompany } from '@/types'

export default function FundingCompaniesPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  
  const [companies, setCompanies] = useState<FundingCompany[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [riskFilter, setRiskFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Verificar permissões
  useEffect(() => {
    if (user && user.role !== 'FUNDING') {
      router.push('/dashboard')
      return
    }
  }, [user, router])

  // Carregar empresas
  useEffect(() => {
    loadCompanies()
  }, [searchTerm, riskFilter, statusFilter])

  const loadCompanies = async () => {
    setLoading(true)
    try {
      const params = {
        search: searchTerm,
        riskLevel: riskFilter,
        status: statusFilter
      }
      
      const response = await mockAPI.funding.getCompanies(params)
      setCompanies(response.data)
    } catch (error) {
      console.error('Erro ao carregar empresas:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Baixo Risco</Badge>
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Médio Risco</Badge>
      case 'high':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Alto Risco</Badge>
      default:
        return <Badge variant="secondary">-</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Ativo</Badge>
      case 'warning':
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">Atenção</Badge>
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">Inativo</Badge>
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
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Empresas Financiadas
                </h1>
                <p className="text-gray-600 text-sm">
                  Acompanhe o desempenho das empresas do seu portfólio
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={loadCompanies}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
            </div>
          </div>

          {/* Filtros */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Buscar por empresa ou CNPJ..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white/60 border-white/40 focus:bg-white/80"
                    />
                  </div>
                </div>
                
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger className="w-[180px] bg-white/60 border-white/40">
                    <SelectValue placeholder="Nível de Risco" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os Riscos</SelectItem>
                    <SelectItem value="low">Baixo Risco</SelectItem>
                    <SelectItem value="medium">Médio Risco</SelectItem>
                    <SelectItem value="high">Alto Risco</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px] bg-white/60 border-white/40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os Status</SelectItem>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="warning">Atenção</SelectItem>
                    <SelectItem value="inactive">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Lista de Empresas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {loading ? (
              // Loading skeletons
              Array.from({ length: 6 }).map((_, index) => (
                <Card key={index} className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg animate-pulse">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <div className="w-32 h-4 bg-gray-300 rounded"></div>
                        <div className="w-24 h-3 bg-gray-300 rounded"></div>
                      </div>
                      <div className="w-16 h-5 bg-gray-300 rounded-full"></div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="w-20 h-3 bg-gray-300 rounded"></div>
                          <div className="w-16 h-4 bg-gray-300 rounded"></div>
                        </div>
                        <div className="space-y-2">
                          <div className="w-20 h-3 bg-gray-300 rounded"></div>
                          <div className="w-16 h-4 bg-gray-300 rounded"></div>
                        </div>
                      </div>
                      <div className="w-full h-8 bg-gray-300 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : companies.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-12">
                <Building2 className="w-16 h-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Nenhuma empresa encontrada
                </h3>
                <p className="text-gray-600 text-center max-w-md">
                  Não há empresas que correspondam aos filtros selecionados.
                </p>
              </div>
            ) : (
              companies.map((company) => (
                <Card key={company.id} className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                          {company.name}
                        </CardTitle>
                        <p className="text-sm text-gray-600">{company.cnpj}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        {getStatusBadge(company.status)}
                        {getRiskBadge(company.riskLevel)}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Métricas principais */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Total Financiado</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(company.totalAmount)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">ROI</p>
                        <div className="flex items-center gap-1">
                          {company.roi >= 5 ? (
                            <TrendingUp className="w-4 h-4 text-green-500" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-500" />
                          )}
                          <span className={`font-semibold ${
                            company.roi >= 5 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {company.roi.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Métricas secundárias */}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-200/50">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Adiantamentos</p>
                        <p className="text-sm font-medium text-gray-700">{company.totalAdvances}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Ticket Médio</p>
                        <p className="text-sm font-medium text-gray-700">{formatCurrency(company.averageTicket)}</p>
                      </div>
                    </div>

                    {/* Taxa de inadimplência */}
                    <div className="pt-2 border-t border-gray-200/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-500">Taxa de Inadimplência</span>
                        <span className={`text-sm font-medium ${
                          company.defaultRate <= 2 ? 'text-green-600' :
                          company.defaultRate <= 5 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {company.defaultRate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            company.defaultRate <= 2 ? 'bg-green-500' :
                            company.defaultRate <= 5 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(company.defaultRate * 10, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="flex gap-2 pt-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1 bg-white/60 border-white/40 hover:bg-white/80"
                        onClick={() => router.push(`/funding/companies/${company.id}`)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Detalhes
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="bg-white/60 border-white/40 hover:bg-white/80"
                        onClick={() => router.push(`/funding/companies/${company.id}/analytics`)}
                      >
                        <BarChart3 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Último adiantamento */}
                    <div className="text-xs text-gray-500 pt-2 border-t border-gray-200/50">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Último adiantamento: {formatDate(company.lastAdvance)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Resumo */}
          {!loading && companies.length > 0 && (
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>
                    Exibindo {companies.length} empresa{companies.length !== 1 ? 's' : ''}
                  </span>
                  <span>
                    Volume total: {formatCurrency(companies.reduce((sum, c) => sum + c.totalAmount, 0))}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MainLayout>
  )
} 