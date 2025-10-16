'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { mockEmployees, mockSalaryAdvances } from '@/lib/mock-data'
import { Employee, SalaryAdvance, AdvanceStatus } from '@/types'
import { 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  TrendingUp,
  FileText,
  Download,
  Eye,
  User
} from 'lucide-react'

export default function EmployeeAdvancesPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [advances, setAdvances] = useState<SalaryAdvance[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    loadEmployeeAndAdvances()
  }, [params.id])

  const loadEmployeeAndAdvances = async () => {
    try {
      setLoading(true)
      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const foundEmployee = mockEmployees.find(emp => emp.id === params.id)
      
      // Verificar se o usuário tem permissão para ver este funcionário
      if (foundEmployee && user?.role === 'COMPANY' && user?.company_id) {
        if (foundEmployee.company_id !== user.company_id) {
          router.push('/employees')
          return
        }
      }
      
      setEmployee(foundEmployee || null)
      
      if (foundEmployee) {
        // Filtrar adiantamentos do funcionário e normalizar status
        const employeeAdvances = mockSalaryAdvances
          .filter(advance => advance.employee_id === foundEmployee.id)
          .map(advance => ({
            ...advance,
            status: normalizeStatus(advance.status)
          }))
        setAdvances(employeeAdvances)
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const normalizeStatus = (s: any): AdvanceStatus => {
    const v = String(s || '').trim().toLowerCase()
    if (['solicitado', 'pending'].includes(v)) return 'solicitado'
    if (['processando', 'processing'].includes(v)) return 'processando'
    if (['pago', 'paid', 'completed'].includes(v)) return 'pago'
    if (['falha', 'failed', 'error'].includes(v)) return 'falha'
    if (['liquidado', 'settled'].includes(v)) return 'liquidado'
    return 'solicitado' // default
  }

  const handleBack = () => {
    router.push(`/employees/${params.id}`)
  }

  const handleViewAdvance = (advanceId: string) => {
    router.push(`/employees/${params.id}/advances/${advanceId}`)
  }

  const handleDownloadAdvance = (advanceId: string) => {
    // Simular download do comprovante
    const advance = advances.find(a => a.id === advanceId)
    if (advance) {
      const link = document.createElement('a')
      link.href = `data:text/plain;charset=utf-8,${encodeURIComponent(
        `COMPROVANTE DE ADIANTAMENTO\n\n` +
        `ID: ${advance.id}\n` +
        `Funcionário: ${advance.employee_name}\n` +
        `CPF: ${advance.employee_cpf}\n` +
        `Valor: ${formatCurrency(advance.amount)}\n` +
        `Total: ${formatCurrency(advance.total_amount)}\n` +
        `Status: ${getStatusLabel(advance.status)}\n` +
        `Solicitado: ${formatDate(advance.requested_at)}\n` +
        `Vencimento: ${formatDate(advance.due_date)}\n\n` +
        `Tarifas:\n` +
        `- Funding: ${formatCurrency(advance.fee_amount_funding)}\n` +
        `- Empresa: ${formatCurrency(advance.fee_amount_company)}\n` +
        `- Corporação: ${formatCurrency(advance.fee_amount_corporation)}`
      )}`
      link.download = `comprovante-${advance.id}.txt`
      link.click()
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      solicitado: { label: 'Solicitado', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      processando: { label: 'Processando', className: 'bg-purple-100 text-purple-800 border-purple-200' },
      pago: { label: 'Pago', className: 'bg-green-100 text-green-800 border-green-200' },
      falha: { label: 'Falhou', className: 'bg-red-100 text-red-800 border-red-200' },
      liquidado: { label: 'Liquidado', className: 'bg-blue-100 text-blue-800 border-blue-200' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.solicitado
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    )
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      solicitado: 'Solicitado',
      processando: 'Processando',
      pago: 'Pago',
      falha: 'Falhou',
      liquidado: 'Liquidado'
    }
    return labels[status as keyof typeof labels] || 'Solicitado'
  }

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      style: 'currency', 
      currency: 'BRL',
      minimumFractionDigits: 2 
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredAdvances = advances.filter(advance => {
    return statusFilter === 'all' || advance.status === statusFilter
  })

  // Check permissions
  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem visualizar histórico de adiantamentos.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando histórico...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!employee) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Funcionário não encontrado</h2>
            <p className="text-gray-600 mb-6">O funcionário que você está procurando não existe ou foi removido.</p>
            <Button onClick={handleBack} className="bg-gradient-to-r from-blue-600 to-indigo-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  const totalAdvances = advances.length
  const totalAmount = advances.reduce((sum, advance) => sum + advance.amount, 0)
  const approvedAdvances = advances.filter(advance => advance.status === 'pago' || advance.status === 'liquidado').length
  const pendingAdvances = advances.filter(advance => advance.status === 'solicitado').length
  const rejectedAdvances = advances.filter(advance => advance.status === 'falha').length

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="mb-8">
            <div className="mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className="text-gray-600 hover:text-gray-900 hover:bg-white/60 backdrop-blur-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </div>
            
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Histórico de Adiantamentos</h1>
              <p className="text-gray-600 mt-1">Detalhes dos adiantamentos solicitados</p>
              <div className="mt-4 p-4 bg-white/60 backdrop-blur-sm rounded-lg border border-white/20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900">{employee.name}</h2>
                    <div className="flex gap-6 mt-1">
                      <span className="text-sm text-gray-600">CPF: {employee.cpf}</span>
                      <span className="text-sm text-gray-600">Salário: {formatCurrency(employee.monthly_salary)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-blue-700 mb-1">Total</p>
                  <p className="text-2xl font-bold text-blue-900">{totalAdvances}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-green-700 mb-1">Valor Total</p>
                  <p className="text-xl font-bold text-green-900">{formatCurrency(totalAmount)}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-emerald-700 mb-1">Aprovados</p>
                  <p className="text-2xl font-bold text-emerald-900">{approvedAdvances}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-yellow-700 mb-1">Pendentes</p>
                  <p className="text-2xl font-bold text-yellow-900">{pendingAdvances}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <XCircle className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-red-700 mb-1">Rejeitados</p>
                  <p className="text-2xl font-bold text-red-900">{rejectedAdvances}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-gray-900">Filtros</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'all'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Todos
                </Button>
                <Button
                  size="sm"
                  onClick={() => setStatusFilter('pending')}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'pending'
                      ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-500/25 hover:bg-yellow-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Pendentes
                </Button>
                <Button
                  size="sm"
                  onClick={() => setStatusFilter('approved')}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'approved'
                      ? 'bg-green-600 text-white shadow-lg shadow-green-500/25 hover:bg-green-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Aprovados
                </Button>
                <Button
                  size="sm"
                  onClick={() => setStatusFilter('completed')}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'completed'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Concluídos
                </Button>
                <Button
                  size="sm"
                  onClick={() => setStatusFilter('rejected')}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'rejected'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-500/25 hover:bg-red-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Rejeitados
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Advances List */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-gray-900">Adiantamentos</CardTitle>
              <CardDescription>
                {filteredAdvances.length} adiantamento(s) encontrado(s)
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {filteredAdvances.length === 0 ? (
                <div className="p-12 text-center">
                  <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Nenhum adiantamento encontrado
                  </h3>
                  <p className="text-gray-600">
                    {statusFilter === 'all' 
                      ? 'Este funcionário ainda não possui adiantamentos.'
                      : 'Nenhum adiantamento com o status selecionado.'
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
                            ID
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Valor
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Solicitado
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Vencimento
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredAdvances.map((advance) => (
                          <tr key={advance.id} className="hover:bg-gray-50 transition-colors duration-200">
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {advance.id}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm font-bold text-green-600">
                                {formatCurrency(advance.amount)}
                              </div>
                              <div className="text-xs text-gray-500">
                                Total: {formatCurrency(advance.total_amount)}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              {getStatusBadge(advance.status)}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatDate(advance.requested_at)}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatDate(advance.due_date)}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                  onClick={() => handleViewAdvance(advance.id)}
                                  title="Visualizar detalhes"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-gray-600 hover:text-gray-700 hover:bg-gray-50"
                                  onClick={() => handleDownloadAdvance(advance.id)}
                                  title="Baixar comprovante"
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