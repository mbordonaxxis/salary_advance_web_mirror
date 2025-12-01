'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import StatsCards from '@/components/ui/stats-cards'
import { useAuthStore } from '@/stores/auth-store'
import { employeesAPI, companiesAPI } from '@/lib/api'
import { EmployeeResponseDTO, Company } from '@/types'
import { Plus, Eye, Edit2, Trash2, Users, DollarSign, Mail, Phone, Calendar, RotateCw, RefreshCw, UserX } from 'lucide-react'
import { tokenManager } from '@/lib/api'

interface DeleteModalState {
  isOpen: boolean
  employee: EmployeeResponseDTO | null
  loading: boolean
}

interface TerminateModalState {
  isOpen: boolean
  employee: EmployeeResponseDTO | null
  loading: boolean
}

const toArray = (resp: any): any[] => {
  if (Array.isArray(resp)) return resp
  if (Array.isArray(resp?.data)) return resp.data
  if (Array.isArray(resp?.items)) return resp.items
  if (Array.isArray(resp?.data?.items)) return resp.data.items
  return []
}

export default function EmployeesPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [employees, setEmployees] = useState<EmployeeResponseDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({ isOpen: false, employee: null, loading: false })
  const [terminateModal, setTerminateModal] = useState<TerminateModalState>({ isOpen: false, employee: null, loading: false })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [statsTotalEmployees, setStatsTotalEmployees] = useState(0)
  const [statsActiveEmployees, setStatsActiveEmployees] = useState(0)
  const [statsTotalPayrollAmount, setStatsTotalPayrollAmount] = useState(0)
  const [company, setCompany] = useState<Company | null>(null)
  const [syncModal, setSyncModal] = useState({ isOpen: false, loading: false })

  const companyId = user?.company_id || user?.tenant_id || ''

  useEffect(() => {
    if (companyId) loadEmployees()
    else setLoading(false)
  }, [companyId, page, pageSize])

  useEffect(() => {
    const handleFocus = () => { if (companyId) loadEmployees() }
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [companyId, page, pageSize])

  useEffect(() => {
    if (companyId) {
      loadStats()
      loadCompany()
    }
  }, [companyId])

  const loadCompany = async () => {
    try {
      const companyData = await companiesAPI.get(companyId)
      setCompany(companyData as Company)
    } catch (error) {
      console.error('Erro ao carregar dados da empresa:', error)
    }
  }

  const loadEmployees = async () => {
    setLoading(true)
    setError(null)
    try {
      const resp: any = await employeesAPI.list(companyId, { page, page_size: pageSize })
      const data = toArray(resp)
      setEmployees(data as any[])
      if (typeof resp?.total === 'number') setTotal(resp.total)
    } catch (error: any) {
      setError('Erro ao carregar funcionários')
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      // Buscar primeira página para obter total geral
      const firstResp: any = await employeesAPI.list(companyId, { page: 1, page_size: 100 })
      const firstItems = toArray(firstResp)
      const grandTotal = Number(firstResp?.total || firstItems.length || 0)
      setStatsTotalEmployees(grandTotal)

      // Agregar ativos e folha percorrendo páginas, se necessário
      let activeCount = 0
      let payrollSum = 0
      const pageSizeAgg = 500
      const totalPagesAgg = Math.max(1, Math.ceil(grandTotal / pageSizeAgg))

      for (let p = 1; p <= totalPagesAgg; p++) {
        const resp: any = await employeesAPI.list(companyId, { page: p, page_size: pageSizeAgg })
        const items = toArray(resp)
        for (const emp of items) {
          const status = (emp as any).employment_status ?? 'active'
          if (status === 'active') {
            activeCount += 1
            payrollSum += Number((emp as any).monthly_salary) || 0
          }
        }
      }
      setStatsActiveEmployees(activeCount)
      setStatsTotalPayrollAmount(payrollSum)
    } catch {
      // Em caso de erro, evitar quebrar a tela e manter zeros
      setStatsTotalEmployees(0)
      setStatsActiveEmployees(0)
      setStatsTotalPayrollAmount(0)
    }
  }

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = searchTerm === '' || 
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.cpf.includes(searchTerm) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase())
    const currentStatus = (employee as any).employment_status ?? 'active'
    const matchesStatus = statusFilter === 'all' || currentStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  // Totais gerais (independentes de filtros)
  const allActiveEmployees = employees.filter(emp => ((emp as any).employment_status ?? 'active') === 'active')
  const allTotalEmployees = employees.length
  const allTotalPayrollAmount = allActiveEmployees.reduce((total, emp) => total + (Number((emp as any).monthly_salary) || 0), 0)
   
  const safeFormatDate = (value?: string) => {
    if (!value) return '-'
    const d = new Date(value)
    return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('pt-BR')
  }

  const handleView = (id: string) => router.push(`/employees/${id}`)
  const handleEdit = (id: string) => router.push(`/employees/${id}/edit`)
  const handleDelete = (employee: EmployeeResponseDTO) => setDeleteModal({ isOpen: true, employee, loading: false })

  const handleConfirmDelete = async () => {
    console.log('handleConfirmDelete chamado', deleteModal.employee)
    if (!deleteModal.employee) {
      console.error('deleteModal.employee está vazio')
      return
    }
    setDeleteModal(prev => ({ ...prev, loading: true }))
    try {
      // Usar a API real para desativar o funcionário
      const user = tokenManager.getUser() as any
      const companyId = user?.company_id || user?.tenant_id
      
      console.log('Company ID:', companyId, 'Employee ID:', deleteModal.employee.id)
      
      if (!companyId) {
        throw new Error('Company ID não encontrado')
      }

      // Desativar o funcionário ao invés de excluir
      // Enviar apenas o campo necessário para evitar problemas com campos vazios
      console.log('Chamando employeesAPI.update...')
      const result = await employeesAPI.update(companyId, deleteModal.employee.id, {
        employment_status: 'inactive'
      })
      console.log('Resultado da atualização:', result)
      
      // Atualizar a lista local
      setEmployees(prev => prev.map(emp => 
        emp.id === deleteModal.employee!.id 
          ? { ...emp, employment_status: 'inactive' }
          : emp
      ))
      
      // Recarregar a lista para garantir que está atualizada
      await loadEmployees()
      
      setDeleteModal({ isOpen: false, employee: null, loading: false })
      alert('Funcionário desativado com sucesso!')
    } catch (error: any) {
      console.error('Erro ao desativar funcionário:', error)
      setDeleteModal(prev => ({ ...prev, loading: false }))
      alert('Erro ao desativar funcionário: ' + (error.message || 'Erro desconhecido'))
    }
  }

  const handleCloseDeleteModal = () => { if (!deleteModal.loading) setDeleteModal({ isOpen: false, employee: null, loading: false }) }

  const handleTerminate = (employee: EmployeeResponseDTO) => {
    // Verificar se já está desligado
    if (employee.employment_status === 'inactive' && employee.termination_date) {
      alert('Este funcionário já está desligado.')
      return
    }
    setTerminateModal({ isOpen: true, employee, loading: false })
  }

  const handleConfirmTerminate = async () => {
    if (!terminateModal.employee) return
    setTerminateModal(prev => ({ ...prev, loading: true }))
    try {
      const user = tokenManager.getUser() as any
      const companyId = user?.company_id || user?.tenant_id
      
      if (!companyId) {
        throw new Error('Company ID não encontrado')
      }

      // Chamar endpoint de terminate
      await employeesAPI.terminate(companyId, terminateModal.employee.id)
      
      // Atualizar a lista local
      setEmployees(prev => prev.map(emp => 
        emp.id === terminateModal.employee!.id 
          ? { ...emp, employment_status: 'inactive', termination_date: new Date().toISOString() }
          : emp
      ))
      
      setTerminateModal({ isOpen: false, employee: null, loading: false })
      alert('Funcionário desligado com sucesso!')
    } catch (error: any) {
      setTerminateModal(prev => ({ ...prev, loading: false }))
      alert('Erro ao desligar funcionário: ' + (error.message || 'Erro desconhecido'))
    }
  }

  const handleCloseTerminateModal = () => { if (!terminateModal.loading) setTerminateModal({ isOpen: false, employee: null, loading: false }) }

  const handleSyncConexa = () => setSyncModal({ isOpen: true, loading: false })

  const handleConfirmSyncConexa = async () => {
    setSyncModal(prev => ({ ...prev, loading: true }))
    try {
      const result = await employeesAPI.syncConexa(companyId)
      alert(`Sincronização concluída! ${result.total_sent} funcionário(s) enviado(s) para a Conexa.`)
      setSyncModal({ isOpen: false, loading: false })
      loadEmployees()
    } catch (error: any) {
      setSyncModal(prev => ({ ...prev, loading: false }))
      alert('Erro ao sincronizar com Conexa: ' + (error.message || 'Erro desconhecido'))
    }
  }

  const handleCloseSyncModal = () => { if (!syncModal.loading) setSyncModal({ isOpen: false, loading: false }) }

  const getStatusBadge = (status: string, terminationDate?: string) => {
    // Se tem termination_date, está desligado
    if (terminationDate) {
      return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">Desligado</Badge>
    }
    
    const statusConfig = { 
      active: { label: 'Ativo', className: 'bg-green-100 text-green-800 border-green-200' }, 
      inactive: { label: 'Inativo', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' }, 
      terminated: { label: 'Desligado', className: 'bg-red-100 text-red-800 border-red-200' } 
    }
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active
    return (<Badge variant="outline" className={config.className}>{config.label}</Badge>)
  }

  const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR')

  const noEmployeesAtAll = employees.length === 0

  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem acessar esta página.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const dashboardStats = [
    { title: 'Total de Funcionários', value: (statsTotalEmployees || allTotalEmployees).toString(), change: { value: '+5%', type: 'up' as const }, icon: <Users className="w-6 h-6 text-white" />, bgColor: 'from-blue-500 to-indigo-600' },
    { title: 'Funcionários Ativos', value: (statsActiveEmployees || allActiveEmployees.length).toString(), change: { value: '+8%', type: 'up' as const }, icon: <Users className="w-6 h-6 text-white" />, bgColor: 'from-green-500 to-emerald-600' },
    { title: 'Folha de Pagamento', value: formatCurrency(statsTotalPayrollAmount || allTotalPayrollAmount), icon: <DollarSign className="w-6 h-6 text-white" />, bgColor: 'from-emerald-500 to-green-600' },
  ]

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
                  <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Funcionários</h1>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">Gerencie os funcionários da sua empresa</p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={loadEmployees}
                  disabled={loading}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50 h-10 px-4"
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
                
                {company?.uses_telemed && (
                  <Button
                    variant="outline"
                    onClick={handleSyncConexa}
                    disabled={syncModal.loading}
                    className="border-green-200 hover:border-green-300 hover:bg-green-50 text-green-700 h-10 px-4"
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${syncModal.loading ? 'animate-spin' : ''}`} />
                    Sincronizar Conexa
                  </Button>
                )}
                
                <Button
                  onClick={() => router.push('/employees/new')}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25 h-10 px-4"
                >
                  <Plus className="w-4 h-4" />
                  <span className="ml-2">Novo Funcionário</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <StatsCards stats={dashboardStats} />

          {/* Filters Section */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Buscar por nome, CPF ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setStatusFilter('all')}
                  size="sm"
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'all'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Todos
                </Button>
                <Button
                  onClick={() => setStatusFilter('active')}
                  size="sm"
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'active'
                      ? 'bg-green-600 text-white shadow-lg shadow-green-500/25 hover:bg-green-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Ativos
                </Button>
                <Button
                  onClick={() => setStatusFilter('inactive')}
                  size="sm"
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    statusFilter === 'inactive'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-500/25 hover:bg-red-700'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  Inativos
                </Button>
              </div>
            </div>
          </div>

          {/* Table Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
            <CardHeader className="pt-6">
              <CardTitle className="text-xl font-semibold text-gray-900">Funcionários Cadastrados</CardTitle>
              <CardDescription>
                Lista completa de funcionários com informações detalhadas e controles de gestão
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600 text-lg">Carregando funcionários...</p>
                </div>
              ) : error ? (
                <div className="p-12 text-center text-red-600">
                  <p>{error}</p>
                  <Button onClick={loadEmployees} className="mt-4">Tentar Novamente</Button>
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Users className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Nenhum funcionário encontrado</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {searchTerm || statusFilter !== 'all'
                      ? 'Tente ajustar os filtros para encontrar funcionários ou limpe a busca para ver todos.'
                      : 'Comece cadastrando seu primeiro funcionário para começar a gerenciar a equipe.'}
                  </p>
                  {noEmployeesAtAll && (
                    <Button 
                      onClick={() => router.push('/employees/new')}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Cadastrar Primeiro Funcionário
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Funcionário
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Contato
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Informações Financeiras
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Data de Contratação
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredEmployees.map((employee) => (
                          <tr key={employee.id} className="hover:bg-gray-50 transition-colors duration-200">
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-lg shadow-lg">
                                  {employee.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                </div>
                                <div>
                                  <div className="text-sm font-semibold text-gray-900">{employee.name}</div>
                                  <div className="text-sm text-gray-500">CPF: {employee.cpf}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="space-y-1">
                                <div className="flex items-center text-sm text-gray-900">
                                  <Mail className="w-4 h-4 text-gray-400 mr-2" />
                                  {employee.email}
                                </div>
                                <div className="flex items-center text-sm text-gray-500">
                                  <Phone className="w-4 h-4 text-gray-400 mr-2" />
                                  {employee.phone}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="space-y-1">
                                <div className="text-sm font-medium text-gray-900">
                                  {formatCurrency((employee as any).monthly_salary || 0)}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="flex items-center text-sm text-gray-900">
                                <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                                {safeFormatDate((employee as any).hire_date || (employee as any).created_at)}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              {getStatusBadge((employee as any).employment_status ?? 'active', employee.termination_date)}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap text-right">
                              <div className="flex justify-end space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleView(employee.id)}
                                  className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(employee.id)}
                                  className="text-green-600 hover:text-green-800 hover:bg-green-50"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleTerminate(employee)}
                                  disabled={employee.employment_status === 'inactive' && !!employee.termination_date}
                                  className="text-orange-600 hover:text-orange-800 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                  title={employee.employment_status === 'inactive' && employee.termination_date ? "Funcionário já está desligado" : "Desligar funcionário"}
                                >
                                  <UserX className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(employee)}
                                  disabled={employee.employment_status === 'inactive'}
                                  className="text-red-600 hover:text-red-800 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                  title={employee.employment_status === 'inactive' ? "Funcionário já está inativo" : "Desativar funcionário"}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">
                      Página {page} de {Math.max(1, Math.ceil((total || filteredEmployees.length) / pageSize))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        disabled={page <= 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                      >Anterior</Button>
                      <Button
                        variant="outline"
                        disabled={page >= Math.max(1, Math.ceil((total || filteredEmployees.length) / pageSize))}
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
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Desativar Funcionário"
        description={
          deleteModal.employee 
            ? `Tem certeza que deseja desativar o funcionário "${deleteModal.employee.name}"? O funcionário será marcado como inativo e não poderá mais solicitar adiantamentos.`
            : ''
        }
        confirmText="Desativar Funcionário"
        cancelText="Cancelar"
        variant="danger"
        loading={deleteModal.loading}
      />

      {/* Terminate Confirmation Modal */}
      <ConfirmationModal
        isOpen={terminateModal.isOpen}
        onClose={handleCloseTerminateModal}
        onConfirm={handleConfirmTerminate}
        title="Desligar Funcionário"
        description={
          terminateModal.employee 
            ? `Tem certeza que deseja desligar o funcionário "${terminateModal.employee.name}"? Esta ação irá marcar o funcionário como inativo e registrar a data de desligamento. Esta ação não pode ser desfeita.`
            : ''
        }
        confirmText="Desligar Funcionário"
        cancelText="Cancelar"
        variant="danger"
        loading={terminateModal.loading}
      />

      {/* Sync Conexa Confirmation Modal */}
      <ConfirmationModal
        isOpen={syncModal.isOpen}
        onClose={handleCloseSyncModal}
        onConfirm={handleConfirmSyncConexa}
        title="Sincronizar com Conexa"
        description="Tem certeza que deseja sincronizar todos os funcionários ativos com a Conexa? Todos os funcionários ativos que ainda não têm ID da Conexa serão enviados para cadastro."
        confirmText="Sincronizar"
        cancelText="Cancelar"
        variant="info"
        loading={syncModal.loading}
      />
    </MainLayout>
  )
} 