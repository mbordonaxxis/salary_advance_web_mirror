'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuthStore } from '@/stores/auth-store'
import { advancesAPI } from '@/lib/client'
import { SalaryAdvance, AdvanceStats } from '@/types'
import { 
  DollarSign,
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Loader,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Search,
  Filter,
  Calendar,
  User,
  TrendingUp,
  TrendingDown,
  RotateCw,
  Download
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { tokenManager } from '@/lib/api'

export default function AdvancesPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [advances, setAdvances] = useState<SalaryAdvance[]>([])
  const [stats, setStats] = useState<AdvanceStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [rejectingAdvanceId, setRejectingAdvanceId] = useState<string | null>(null)
  const [showApproveModal, setShowApproveModal] = useState(false)
  const [approvingAdvanceId, setApprovingAdvanceId] = useState<string | null>(null)
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('all')
  // Paginação
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    // Aguarda usuário carregado para evitar chamada dupla (sem e com company)
    if (!user) return
    loadAdvances()
  }, [user, statusFilter, dateFilter, searchTerm, page, pageSize])

  const toArray = (resp: any): any[] => {
    if (Array.isArray(resp)) return resp
    if (Array.isArray(resp?.data)) return resp.data
    if (Array.isArray(resp?.items)) return resp.items
    if (Array.isArray(resp?.data?.items)) return resp.data.items
    return []
  }

  const safeNumber = (v: any, fallback = 0): number => {
    const n = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(n) ? n : fallback
  }

  // Cards agora usam endpoint /companies/{id}/advances/stats (totais independentes de filtros)
  const loadStatsFromServer = async () => {
    try {
      const user = tokenManager.getUser() as any
      let s: any
      
      if (user?.role === 'FUNDING') {
        // Para funding, usar endpoint global de stats
        s = await advancesAPI.getGlobalStats()
      } else {
        // Para company/admin, usar endpoint por empresa
        s = await advancesAPI.getCompanyStats()
      }
      
      setStats({
        total: s.total || 0,
        totalAmount: s.total_amount ?? s.totalAmount ?? 0,
        averageAmount: s.average_amount ?? s.averageAmount ?? 0,
        approvalRate: s.approval_rate ?? s.approvalRate ?? 0,
        pending: s.pending ?? 0,
        totalFees: s.total_fees ?? s.totalFees ?? 0,
      } as any)
    } catch (e) {
      console.error('Erro ao carregar stats:', e)
      // mantém silencioso; cards ficam ocultos se stats nulas
    }
  }

  const loadAdvances = async () => {
    setLoading(true)
    try {
      const params: any = { page, page_size: pageSize }
      const user = tokenManager.getUser() as any
      
      let response: any
      if (user?.role === 'FUNDING') {
        // Para funding, usar endpoint global
        response = await advancesAPI.listGlobal(params)
      } else {
        // Para company/admin, usar endpoint por empresa
        response = await advancesAPI.list(params)
      }
      
      const items = toArray(response) as any[]
      if (typeof response?.total === 'number') setTotal(response.total)

      // Backend já envia employee_name, employee_cpf e monthly_salary no próprio item
      setAdvances(items as any[])
      loadStatsFromServer()
    } catch (error) {
      console.error('Erro ao carregar adiantamentos:', error)
      toast.error('Erro ao carregar adiantamentos')
    } finally {
      setLoading(false)
    }
  }
 
  // Removido fetch remoto de stats (/advances/stats). Cards são calculados localmente.

  const handleApprove = async (advanceId: string) => {
    setApprovingAdvanceId(advanceId)
    setShowApproveModal(true)
  }

  const handleConfirmApprove = async () => {
    if (!approvingAdvanceId) return

    setActionLoading(approvingAdvanceId)
    try {
      await advancesAPI.approve(approvingAdvanceId, 'Aprovado via confirmação')
      toast.success('Adiantamento aprovado com sucesso!')
      setShowApproveModal(false)
      setApprovingAdvanceId(null)
      loadAdvances()
      // loadStats() // Stats são calculados localmente
    } catch (error: any) {
      toast.error(error.message || 'Erro ao aprovar adiantamento')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (advanceId: string) => {
    setRejectingAdvanceId(advanceId)
    setShowRejectModal(true)
  }

  const handleConfirmReject = async () => {
    if (!rejectingAdvanceId || !rejectionReason.trim()) return

    setActionLoading(rejectingAdvanceId)
    try {
      await advancesAPI.reject(rejectingAdvanceId, rejectionReason.trim())
      toast.success('Adiantamento rejeitado')
      setShowRejectModal(false)
      setRejectionReason('')
      setRejectingAdvanceId(null)
      loadAdvances()
      // loadStats() // Stats são calculados localmente
    } catch (error: any) {
      toast.error(error.message || 'Erro ao rejeitar adiantamento')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDownloadPDF = async (advance: SalaryAdvance) => {
    try {
      const pdfContent = `\n        COMPROVANTE DE ADIANTAMENTO\n\n        ID: ${advance.id}\n        Funcionário: ${advance.employee_name}\n        CPF: ${advance.employee_cpf}\n        Valor Solicitado: ${formatCurrency(advance.amount)}\n        Valor Total: ${formatCurrency(advance.total_amount)}\n        Status: ${getStatusLabel(advance.status)}\n        Data da Solicitação: ${formatDate(advance.requested_at)}\n        Data de Vencimento: ${formatDate(advance.due_date)}\n        \n        Tarifas:\n        - Funding: ${formatCurrency(advance.fee_amount_funding)}\n        - Empresa: ${formatCurrency(advance.fee_amount_company)}\n        - Corporação: ${formatCurrency(advance.fee_amount_corporation)}\n        \n        Observações: ${advance.notes || 'Nenhuma observação'}\n      `
      const blob = new Blob([pdfContent], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `comprovante-${advance.id}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      toast.success('Comprovante PDF baixado com sucesso!')
    } catch (error) {
      toast.error('Erro ao gerar PDF')
    }
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Pendente',
      approved: 'Aprovado',
      processing: 'Processando',
      completed: 'Concluído',
      rejected: 'Rejeitado',
      failed: 'Falhou',
      paid: 'Pago',
      settled: 'Liquidado',
    }
    return labels[status as keyof typeof labels] || 'Pendente'
  }

  if (user?.role !== 'COMPANY' && user?.role !== 'FUNDING' && user?.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Você não tem permissão para acessar os adiantamentos.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      solicitado: { label: 'Solicitado', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      processando: { label: 'Processando', className: 'bg-purple-100 text-purple-800', icon: Loader },
      pago: { label: 'Pago', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      falha: { label: 'Falhou', className: 'bg-red-100 text-red-800', icon: XCircle },
      liquidado: { label: 'Liquidado', className: 'bg-blue-100 text-blue-800', icon: CheckCircle },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.solicitado
    const Icon = config.icon
    
    return (
      <Badge variant="outline" className={config.className}>
        <Icon className={`w-3 h-3 mr-1 ${status === 'processando' ? 'animate-spin' : ''}`} />
        {config.label}
      </Badge>
    )
  }

  const formatCurrency = (value: any) => {
    const n = safeNumber(value, 0)
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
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

  const canApproveReject = (advance: any) => {
    const roleOk = (user?.role || '').toUpperCase() === 'COMPANY'
    const statusOk = (advance._status || '').toLowerCase() === 'solicitado'
    return roleOk && statusOk
  }

  const getEmployeeName = (a: any) => a.employee_name || a.employeeName || a.employee_full_name || a.employeeFullName || a.employee?.name || a.name || '-'
  const getEmployeeCPF = (a: any) => a.employee_cpf || a.employeeCPF || a.employee?.cpf || a.cpf || '-'
  const getMonthlySalary = (a: any) => safeNumber(a.monthly_salary ?? a.employee_monthly_salary ?? a.employee?.monthly_salary ?? a.salary ?? a.employee_salary, 0)
  const getAdvancePercentage = (a: any) => {
    const salary = getMonthlySalary(a)
    const amount = safeNumber(a.amount, 0)
    if (!salary || salary <= 0) return 0
    return (amount / salary) * 100
  }
  const normalizeStatus = (s: any) => {
    const v = String(s || '').trim().toLowerCase()
    if (['solicitado', 'pending'].includes(v)) return 'solicitado'
    if (['processando', 'processing'].includes(v)) return 'processando'
    if (['pago', 'paid', 'completed'].includes(v)) return 'pago'
    if (['falha', 'failed', 'error'].includes(v)) return 'falha'
    if (['liquidado', 'settled'].includes(v)) return 'liquidado'
    return v
  }

  // Normalização e filtros client-side (sem afetar cards)
  const normalized = (advances || []).map(a => ({
    ...a,
    _name: getEmployeeName(a),
    _cpf: getEmployeeCPF(a),
    _salary: getMonthlySalary(a),
    _pct: getAdvancePercentage(a),
    _status: normalizeStatus((a as any).status),
  }))

  const matchesSearch = (a: any) => {
    // Para FUNDING, não aplicar filtro de busca
    if (user?.role === 'FUNDING') return true
    
    const q = searchTerm.trim().toLowerCase()
    if (!q) return true
    return (
      a._name.toLowerCase().includes(q) ||
      a._cpf.toLowerCase().includes(q) ||
      String(a.id).toLowerCase().includes(q)
    )
  }
  const matchesStatus = (a: any) => statusFilter === 'all' || a._status === statusFilter
  const matchesDate = (a: any) => {
    if (dateFilter === 'all') return true
    const ts = new Date(a.requested_at).getTime()
    const now = new Date()
    if (dateFilter === 'today') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
      const end = start + 24 * 60 * 60 * 1000 - 1
      return ts >= start && ts <= end
    }
    if (dateFilter === 'week') {
      const start = new Date(now)
      start.setDate(start.getDate() - 7)
      return ts >= start.getTime()
    }
    if (dateFilter === 'month') {
      const start = new Date(now)
      start.setMonth(start.getMonth() - 1)
      return ts >= start.getTime()
    }
    return true
  }
  const filtered = normalized.filter(a => matchesSearch(a) && matchesStatus(a) && matchesDate(a))
  const totalPages = Math.max(1, Math.ceil((total || filtered.length) / pageSize))
  const paged = filtered
 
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
                  <div className="w-2 h-8 bg-gradient-to-b from-emerald-500 to-green-600 rounded-full"></div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Gestão de Adiantamentos</h1>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                  {user?.role === 'COMPANY' && 'Gerencie os adiantamentos dos seus funcionários'}
                  {user?.role === 'FUNDING' && 'Acompanhe os adiantamentos financiados'}
                  {user?.role === 'ADMIN' && 'Visão consolidada de todos os adiantamentos'}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { loadAdvances(); // loadStats() // Stats são calculados localmente
                  }}
                  disabled={loading}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total de Adiantamentos</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-green-600 font-medium">+12%</span>
                    <span className="text-gray-600 ml-1">vs mês anterior</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Volume Total</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalAmount)}</p>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <span className="text-gray-600">Ticket médio: </span>
                    <span className="text-gray-900 font-medium ml-1">{formatCurrency(stats.averageAmount)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Taxa de Aprovação</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.approvalRate.toFixed(1)}%</p>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <span className="text-gray-600">Pendentes: </span>
                    <span className="text-amber-600 font-medium ml-1">{stats.pending}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Receita em Tarifas</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalFees)}</p>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-green-600 font-medium">+8%</span>
                    <span className="text-gray-600 ml-1">vs mês anterior</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Filters (sempre visíveis) */}
          <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
              <CardDescription>Refine sua busca por adiantamentos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Search - apenas para COMPANY e ADMIN */}
                {user?.role !== 'FUNDING' && (
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar por funcionário, CPF ou ID..."
                      value={searchTerm}
                      onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
                      className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                )}

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Todos os Status</option>
                  <option value="solicitado">Solicitados</option>
                  <option value="processando">Processando</option>
                  <option value="pago">Pagos</option>
                  <option value="falha">Falharam</option>
                  <option value="liquidado">Liquidados</option>
                </select>

                {/* Date Filter */}
                <select
                  value={dateFilter}
                  onChange={(e) => { setDateFilter(e.target.value); setPage(1) }}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Todos os Períodos</option>
                  <option value="today">Hoje</option>
                  <option value="week">Última Semana</option>
                  <option value="month">Último Mês</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Advances Table */}
          <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Lista de Adiantamentos</CardTitle>
                  <CardDescription>
                    {total || filtered.length} adiantamento(s) no total
                  </CardDescription>
                </div>
                
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600 text-lg">Carregando adiantamentos...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-12 text-center">
                  <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Nenhum adiantamento encontrado
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                      ? 'Tente ajustar os filtros para encontrar adiantamentos'
                      : 'Ainda não há adiantamentos registrados'
                    }
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          {user?.role === 'ADMIN' && (
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Funcionário
                            </th>
                          )}
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Valor
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Data Solicitação
                          </th>
                          {user?.role === 'ADMIN' && (
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              % Salário
                            </th>
                          )}
                          <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {paged.map((advance: any) => (
                          <tr key={advance.id} className="hover:bg-gray-50 transition-colors duration-200">
                            {user?.role === 'ADMIN' && (
                              <td className="px-6 py-5 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                                    <User className="w-5 h-5 text-white" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">
                                      {advance._name}
                                    </div>
                                    <div className="text-sm text-gray-500 font-mono">
                                      {advance._cpf}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            )}
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                <div className="font-medium">{formatCurrency(advance.amount)}</div>
                                <div className="text-xs text-gray-500">
                                  Total: {formatCurrency(advance.total_amount)}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              {getStatusBadge(advance._status)}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatDate(advance.requested_at)}
                              </div>
                            </td>
                            {user?.role === 'ADMIN' && (
                              <td className="px-6 py-5 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {advance._pct.toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-500">
                                  de {formatCurrency(advance._salary)}
                                </div>
                              </td>
                            )}
                            <td className="px-6 py-5 whitespace-nowrap text-right">
                              <div className="flex justify-end space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => router.push(`/advances/${advance.id}`)}
                                  className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-all duration-200 hover:shadow-md transform hover:scale-110"
                                  title="Ver Detalhes"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDownloadPDF(advance)}
                                  className="text-purple-600 hover:text-purple-800 hover:bg-purple-50 transition-all duration-200 hover:shadow-md transform hover:scale-110"
                                  title="Baixar PDF"
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                                
                                {canApproveReject(advance) && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleApprove(advance.id)}
                                      disabled={actionLoading === advance.id}
                                      className="text-green-600 hover:text-green-800 hover:bg-green-50 transition-all duration-200 hover:shadow-md transform hover:scale-110"
                                      title="Aprovar"
                                    >
                                      {actionLoading === advance.id ? (
                                        <Loader className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <ThumbsUp className="w-4 h-4" />
                                      )}
                                    </Button>
                                    
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleReject(advance.id)}
                                      disabled={actionLoading === advance.id}
                                      className="text-red-600 hover:text-red-800 hover:bg-red-50 transition-all duration-200 hover:shadow-md transform hover:scale-110"
                                      title="Rejeitar"
                                    >
                                      <ThumbsDown className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">Página {page} de {Math.max(1, Math.ceil((total || filtered.length) / pageSize))} • Total: {total || filtered.length}</div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        disabled={page <= 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                      >Anterior</Button>
                      <Button
                        variant="outline"
                        disabled={page >= Math.max(1, Math.ceil((total || filtered.length) / pageSize))}
                        onClick={() => setPage(p => p + 1)}
                      >Próxima</Button>
                      <select
                        value={pageSize}
                        onChange={(e) => { setPage(1); setPageSize(parseInt(e.target.value, 10) || 10) }}
                        className="ml-2 border border-gray-300 rounded-md text-sm px-2 py-1"
                      >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal de Confirmação de Aprovação */}
      <Dialog open={showApproveModal} onOpenChange={setShowApproveModal}>
        <DialogContent className="sm:max-w-md bg-white shadow-2xl border-0 rounded-xl">
          <DialogHeader>
            <DialogTitle>Aprovar Adiantamento</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja aprovar este adiantamento? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-800">Confirmação de Aprovação</p>
                <p className="text-xs text-green-600">O adiantamento será aprovado e processado automaticamente.</p>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowApproveModal(false)
                setApprovingAdvanceId(null)
              }}
              disabled={actionLoading === approvingAdvanceId}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmApprove}
              disabled={actionLoading === approvingAdvanceId}
              className="bg-green-600 hover:bg-green-700"
            >
              {actionLoading === approvingAdvanceId ? (
                <Loader className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Confirmar Aprovação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Rejeição */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent className="sm:max-w-md bg-white shadow-2xl border-0 rounded-xl">
          <DialogHeader>
            <DialogTitle>Rejeitar Adiantamento</DialogTitle>
            <DialogDescription>
              Informe o motivo da rejeição do adiantamento. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="rejection-reason" className="block text-sm font-medium text-gray-700 mb-2">
                Motivo da Rejeição
              </label>
              <textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Digite o motivo da rejeição..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none selection:bg-primary selection:text-primary-foreground select-text"
                rows={4}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectModal(false)
                setRejectionReason('')
                setRejectingAdvanceId(null)
              }}
              disabled={actionLoading === rejectingAdvanceId}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmReject}
              disabled={actionLoading === rejectingAdvanceId || !rejectionReason.trim()}
              variant="destructive"
              className="bg-red-600 hover:bg-red-700"
            >
              {actionLoading === rejectingAdvanceId ? (
                <Loader className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4 mr-2" />
              )}
              Rejeitar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  )
} 