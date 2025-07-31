'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import CrudLayout from '@/components/layout/crud-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import { 
  Building2, 
  Plus, 
  Eye,
  Edit,
  Trash2,
  MapPin,
  Phone,
  Mail,
  TrendingUp,
  Activity
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { mockAPI } from '@/lib/mock-data'
import { companiesAPI } from '@/lib/api'
import { Company, CompanyResponseDTO } from '@/types'

interface CompaniesPageState {
  companies: CompanyResponseDTO[]
  loading: boolean
  error: string | null
  search: string
  statusFilter: string
  stateFilter: string
  page: number
  pageSize: number
  total: number
}

interface DeleteModalState {
  isOpen: boolean
  company: CompanyResponseDTO | null
  loading: boolean
}

export default function CompaniesPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  const [state, setState] = useState<CompaniesPageState>({
    companies: [],
    loading: true,
    error: null,
    search: '',
    statusFilter: '',
    stateFilter: '',
    page: 1,
    pageSize: 10,
    total: 0
  })

  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({
    isOpen: false,
    company: null,
    loading: false
  })

  const loadCompanies = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      // Try real API first
      const response = await companiesAPI.list({
        page: state.page,
        page_size: state.pageSize
      })
      
      setState(prev => ({
        ...prev,
        companies: response.items,
        total: response.total,
        loading: false
      }))
    } catch (error: any) {
      console.error('Real API failed, falling back to mock:', error)
      
      // Fallback to mock API
      try {
        const params = {
          search: state.search,
          status: state.statusFilter,
          state: state.stateFilter,
          page: state.page,
          pageSize: state.pageSize
        }
        
        const mockResponse = await mockAPI.companies.list(params)
        
        setState(prev => ({
          ...prev,
          companies: mockResponse.data,
          total: mockResponse.total,
          loading: false
        }))
      } catch (mockError: any) {
        setState(prev => ({
          ...prev,
          error: mockError.message,
          loading: false
        }))
      }
    }
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadCompanies()
    }
  }, [state.search, state.statusFilter, state.stateFilter, state.page, user?.role])

  const handleSearch = (value: string) => {
    setState(prev => ({ ...prev, search: value, page: 1 }))
  }

  const handleStatusFilter = (status: string) => {
    setState(prev => ({ 
      ...prev, 
      statusFilter: status === prev.statusFilter ? '' : status, 
      page: 1 
    }))
  }

  const handleDelete = (company: CompanyResponseDTO) => {
    setDeleteModal({
      isOpen: true,
      company,
      loading: false
    })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.company) return

    setDeleteModal(prev => ({ ...prev, loading: true }))
    
    try {
      // Try real API first
      await companiesAPI.delete(deleteModal.company.id)
      
      setDeleteModal({ isOpen: false, company: null, loading: false })
      loadCompanies() // Reload the list
    } catch (error: any) {
      console.error('Real API delete failed, falling back to mock:', error)
      
      // Fallback to mock API
      try {
        await mockAPI.companies.delete(deleteModal.company.id)
        
        setDeleteModal({ isOpen: false, company: null, loading: false })
        loadCompanies() // Reload the list
      } catch (mockError: any) {
        setDeleteModal(prev => ({ ...prev, loading: false }))
        alert('Erro ao excluir empresa: ' + mockError.message)
      }
    }
  }

  const handleCloseDeleteModal = () => {
    if (!deleteModal.loading) {
      setDeleteModal({ isOpen: false, company: null, loading: false })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Ativa</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Inativa</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  // Redirect if not admin
  if (user?.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem acessar esta página.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const uniqueStates = [...new Set(state.companies.map(c => c.state))].sort()
  const activeCompanies = state.companies.filter(c => c.status === 'active').length
  const inactiveCompanies = state.companies.filter(c => c.status === 'inactive').length

  // Stats for the layout
  const stats = [
    {
      label: 'TOTAL',
      value: state.total,
      icon: <Building2 className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600',
      iconColor: 'text-white',
      trend: { value: '+12%', type: 'up' as const, color: 'text-green-600' }
    },
    {
      label: 'ATIVAS',
      value: activeCompanies,
      icon: <Activity className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-green-500 to-green-600',
      iconColor: 'text-white',
      trend: { value: '+8%', type: 'up' as const, color: 'text-green-600' }
    },
    {
      label: 'INATIVAS',
      value: inactiveCompanies,
      icon: <div className="w-8 h-8 rounded-full bg-white shadow-inner"></div>,
      iconBg: 'bg-gradient-to-br from-red-500 to-red-600',
      iconColor: 'text-white',
      trend: { value: '-3%', type: 'down' as const, color: 'text-red-600' }
    },
    {
      label: 'ESTADOS',
      value: uniqueStates.length,
      icon: <MapPin className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600',
      iconColor: 'text-white'
    }
  ]

  // Filters configuration
  const filters = {
    search: {
      placeholder: 'Buscar por nome, CNPJ, email ou cidade...',
      value: state.search,
      onChange: handleSearch
    },
    buttons: [
      {
        label: 'Ativas',
        active: state.statusFilter === 'active',
        onClick: () => handleStatusFilter('active')
      },
      {
        label: 'Inativas',
        active: state.statusFilter === 'inactive',
        onClick: () => handleStatusFilter('inactive')
      }
    ]
  }

  // Actions configuration
  const actions = [
    {
      label: 'Nova Empresa',
      icon: <Plus className="w-4 h-4" />,
      onClick: () => window.location.href = '/companies/new',
      variant: 'default' as const
    }
  ]

  return (
    <MainLayout>
      <CrudLayout
        title="Gestão de Empresas"
        description="Gerencie todas as empresas cadastradas no sistema com controle total sobre configurações e status"
        stats={stats}
        filters={filters}
        actions={actions}
        loading={state.loading}
        onRefresh={loadCompanies}
      >
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-gray-900">Empresas Cadastradas</CardTitle>
          <CardDescription>
            Lista completa de empresas com informações detalhadas e controles de gestão
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {state.loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
              <p className="mt-4 text-gray-600 text-lg">Carregando empresas...</p>
            </div>
          ) : state.error ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Erro ao carregar</h3>
              <p className="text-red-600 mb-4">{state.error}</p>
              <Button onClick={loadCompanies} variant="outline">
                Tentar Novamente
              </Button>
            </div>
          ) : state.companies.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Building2 className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Nenhuma empresa encontrada</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {state.search || state.statusFilter ? 
                  'Tente ajustar os filtros para encontrar empresas ou limpe a busca para ver todas.' :
                  'Comece cadastrando sua primeira empresa para começar a gerenciar o sistema.'
                }
              </p>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Cadastrar Primeira Empresa
              </Button>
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
                        Contato
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Localização
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Configurações
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {state.companies.map((company, index) => (
                      <tr 
                        key={company.id} 
                        className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 transition-all duration-200"
                      >
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                              <Building2 className="w-6 h-6 text-white" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-gray-900">
                                {company.name}
                              </div>
                              <div className="text-sm text-gray-500 font-mono">
                                {company.cnpj} • {company.company_code}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="text-sm space-y-1">
                            <div className="flex items-center text-gray-900">
                              <Mail className="w-3 h-3 text-gray-400 mr-2" />
                              <span className="truncate max-w-[200px]">{company.email}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Phone className="w-3 h-3 text-gray-400 mr-2" />
                              {company.phone}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-900">
                            <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                            <span>{company.city}, {company.state}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="text-sm text-gray-900 space-y-1">
                            <div className="flex items-center">
                              <TrendingUp className="w-3 h-3 text-green-500 mr-2" />
                              <span>Adiantamento: {company.advance_percentage}%</span>
                            </div>
                            <div>Taxa: {company.fee_percentage}%</div>
                            <div>Pagamento: Dia {company.payroll_day}</div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          {getStatusBadge(company.status)}
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => router.push(`/companies/${company.id}`)}
                              className="hover:bg-blue-50 hover:text-blue-600"
                              title="Visualizar detalhes"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => window.location.href = `/companies/${company.id}/edit`}
                              className="hover:bg-purple-50 hover:text-purple-600"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleDelete(company)}
                              className="hover:bg-red-50 hover:text-red-600"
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
              
              {/* Pagination */}
              {state.companies.length > 0 && (
                <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Mostrando <span className="font-semibold">{((state.page - 1) * state.pageSize) + 1}</span> até{' '}
                    <span className="font-semibold">{Math.min(state.page * state.pageSize, state.total)}</span> de{' '}
                    <span className="font-semibold">{state.total}</span> empresas
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setState(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={state.page === 1}
                      className="border-gray-300 hover:border-gray-400"
                    >
                      Anterior
                    </Button>
                    <span className="text-sm text-gray-700 px-3 py-1 bg-white rounded border">
                      {state.page} de {Math.ceil(state.total / state.pageSize)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setState(prev => ({ ...prev, page: prev.page + 1 }))}
                      disabled={state.page >= Math.ceil(state.total / state.pageSize)}
                      className="border-gray-300 hover:border-gray-400"
                    >
                      Próxima
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </CrudLayout>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Excluir Empresa"
        description={
          deleteModal.company 
            ? `Tem certeza que deseja excluir a empresa "${deleteModal.company.name}"? Esta ação não pode ser desfeita e todos os dados relacionados serão permanentemente removidos.`
            : ''
        }
        confirmText="Excluir Empresa"
        cancelText="Cancelar"
        variant="danger"
        loading={deleteModal.loading}
      />
    </MainLayout>
  )
} 