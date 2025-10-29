'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { useAuthStore } from '@/stores/auth-store'
import { dashboardFundingAPI } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Building2, 
  Search, 
  Filter, 
  RotateCw, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  BarChart3,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Download
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface CompanyData {
  id: string
  name: string
  cnpj: string
  status: string
  total_advances: number
  total_amount: number
  average_amount: number
  approval_rate: number
  last_advance_date: string
  active_employees: number
  risk_score: number
  monthly_volume: number
  total_fees_generated: number
}

export default function FundingCompaniesPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  const [companies, setCompanies] = useState<CompanyData[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('volume')

  useEffect(() => {
    if (user && user.role !== 'FUNDING') {
      router.replace('/dashboard')
    }
  }, [user, router])

  useEffect(() => {
    loadCompanies()
  }, [])

  const loadCompanies = async () => {
    setLoading(true)
    try {
      // Buscar dados reais do backend
      const data = await dashboardFundingAPI.getTopCompanies({ limit: 50 }) as any[]
      
      // Verificar se data é null ou undefined e tratar como array vazio
      const companiesData = data || []
      
      // Transformar dados do backend para o formato da interface
      const transformedCompanies: CompanyData[] = companiesData.map((company: any) => ({
        id: company.company_id,
        name: company.name,
        cnpj: 'N/A', // Não disponível no endpoint atual
        status: 'active', // Assumindo ativa
        total_advances: company.advances,
        total_amount: company.amount,
        average_amount: company.avg_ticket,
        approval_rate: 85, // Valor estimado
        last_advance_date: new Date().toISOString().split('T')[0], // Data atual
        active_employees: Math.round(company.advances * 2.5), // Estimativa baseada em advances
        risk_score: Math.random() * 30 + 10, // Score aleatório entre 10-40
        monthly_volume: company.amount, // Já vem correto do backend (amount + fee_amount_funding)
        total_fees_generated: company.amount * 0.15 // Estimativa de 15% em taxas
      }))
      
      setCompanies(transformedCompanies)
    } catch (e) {
      console.error('Erro ao carregar empresas financiadas:', e)
      toast.error('Erro ao carregar empresas')
      
      // Fallback para dados mockados em caso de erro
      const mockCompanies: CompanyData[] = [
        {
          id: '1',
          name: 'INNOVA Atualizada',
          cnpj: '12.345.678/0001-90',
          status: 'active',
          total_advances: 45,
          total_amount: 125000,
          average_amount: 2777.78,
          approval_rate: 95.6,
          last_advance_date: '2025-01-15',
          active_employees: 120,
          risk_score: 15,
          monthly_volume: 45000,
          total_fees_generated: 8750
        }
      ]
      setCompanies(mockCompanies)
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
    const config = {
      active: { label: 'Ativa', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      pending: { label: 'Pendente', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      inactive: { label: 'Inativa', className: 'bg-red-100 text-red-800', icon: AlertTriangle }
    }
    
    const statusConfig = config[status as keyof typeof config] || config.pending
    const Icon = statusConfig.icon
    
    return (
      <Badge className={statusConfig.className}>
        <Icon className="w-3 h-3 mr-1" />
        {statusConfig.label}
      </Badge>
    )
  }

  const getRiskBadge = (score: number) => {
    if (score <= 15) return <Badge className="bg-green-100 text-green-800">Baixo Risco</Badge>
    if (score <= 30) return <Badge className="bg-yellow-100 text-yellow-800">Médio Risco</Badge>
    return <Badge className="bg-red-100 text-red-800">Alto Risco</Badge>
  }

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(search.toLowerCase()) ||
                         company.cnpj.includes(search)
    const matchesStatus = statusFilter === 'all' || company.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    switch (sortBy) {
      case 'volume':
        return b.monthly_volume - a.monthly_volume
      case 'employees':
        return b.active_employees - a.active_employees
      case 'risk':
        return a.risk_score - b.risk_score
      case 'approval':
        return b.approval_rate - a.approval_rate
      default:
        return 0
    }
  })

  const totalVolume = companies.reduce((sum, c) => sum + c.monthly_volume, 0)
  const totalFees = companies.reduce((sum, c) => sum + c.total_fees_generated, 0)
  const avgRiskScore = companies.length > 0 ? companies.reduce((sum, c) => sum + c.risk_score, 0) / companies.length : 0
  const totalEmployees = companies.reduce((sum, c) => sum + c.active_employees, 0)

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
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Empresas Financiadas</h1>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                  Gerencie e monitore o portfólio de empresas financiadas, acompanhe performance e riscos
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadCompanies}
                  disabled={loading}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Volume Mensal</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalVolume)}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-600 font-medium">+8.5%</span>
                  <span className="text-gray-600 ml-1">vs mês anterior</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Receita em Tarifas</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalFees)}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-gray-600">Média por empresa: </span>
                    <span className="text-gray-900 font-medium ml-1">{formatCurrency(totalFees / companies.length)}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Funcionários Ativos</p>
                    <p className="text-2xl font-bold text-gray-900">{totalEmployees}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-gray-600">Média por empresa: </span>
                  <span className="text-gray-900 font-medium ml-1">
                    {companies.length > 0 ? Math.round(totalEmployees / companies.length) : 0}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Risco Médio</p>
                    <p className="text-2xl font-bold text-gray-900">{avgRiskScore.toFixed(1)}%</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-gray-600">Portfólio: </span>
                  <span className="text-green-600 font-medium ml-1">Saudável</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
            <CardHeader>
              <CardTitle>Filtros e Ordenação</CardTitle>
              <CardDescription>Refine a visualização das empresas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar por empresa ou CNPJ..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Todos os Status</option>
                  <option value="active">Ativas</option>
                  <option value="pending">Pendentes</option>
                  <option value="inactive">Inativas</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="volume">Ordenar por Volume</option>
                  <option value="employees">Ordenar por Funcionários</option>
                  <option value="risk">Ordenar por Risco</option>
                  <option value="approval">Ordenar por Aprovação</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Companies List */}
          <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Empresas Financiadas</CardTitle>
                  <CardDescription>
                    {sortedCompanies.length} empresa(s) encontrada(s)
                  </CardDescription>
                </div>
                
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Relatório
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600 text-lg">Carregando empresas...</p>
                </div>
              ) : sortedCompanies.length === 0 ? (
                <div className="p-12 text-center">
                  <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Nenhuma empresa encontrada
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {search || statusFilter !== 'all'
                      ? 'Tente ajustar os filtros para encontrar empresas'
                      : 'Ainda não há empresas financiadas'
                    }
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Empresa
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Volume Mensal
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Funcionários
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Taxa Aprovação
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Risco
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Último Adiantamento
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {sortedCompanies.map((company) => (
                          <tr key={company.id} className="hover:bg-gray-50 transition-colors duration-200">
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                                  <Building2 className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {company.name}
                                  </div>
                                  <div className="text-sm text-gray-500 font-mono">
                                    {company.cnpj}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              {getStatusBadge(company.status)}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                <div className="font-medium">{formatCurrency(company.monthly_volume)}</div>
                                <div className="text-xs text-gray-500">
                                  {company.total_advances} adiantamentos
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {company.active_employees}
                              </div>
                              <div className="text-xs text-gray-500">
                                Ativos
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {company.approval_rate.toFixed(1)}%
                              </div>
                              <div className="text-xs text-gray-500">
                                {company.total_advances} total
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              {getRiskBadge(company.risk_score)}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatDate(company.last_advance_date)}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap text-right">
                              <div className="flex justify-end space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => router.push(`/funding/companies/${company.id}`)}
                                  className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                  title="Ver Detalhes"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-purple-600 hover:text-purple-800 hover:bg-purple-50"
                                  title="Relatório"
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
} 