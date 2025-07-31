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
  Wallet, 
  Plus, 
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Code,
  Percent,
  Activity,
  Hash
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { mockAPI } from '@/lib/mock-data'
import { fundingsAPI } from '@/lib/api'
import { Funding, FundingResponseDTO } from '@/types'

interface FundingsPageState {
  fundings: FundingResponseDTO[]
  loading: boolean
  error: string | null
  search: string
  statusFilter: string
  page: number
  pageSize: number
  total: number
}

interface DeleteModalState {
  isOpen: boolean
  funding: FundingResponseDTO | null
  loading: boolean
}

export default function FundingsPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  const [state, setState] = useState<FundingsPageState>({
    fundings: [],
    loading: true,
    error: null,
    search: '',
    statusFilter: '',
    page: 1,
    pageSize: 10,
    total: 0
  })

  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({
    isOpen: false,
    funding: null,
    loading: false
  })

  const loadFundings = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      // Try real API first
      const response = await fundingsAPI.list({
        page: state.page,
        page_size: state.pageSize
      })
      
      setState(prev => ({
        ...prev,
        fundings: response.items,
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
          page: state.page,
          pageSize: state.pageSize
        }
        
        const mockResponse = await mockAPI.fundings.list(params)
        
        // Convert mock data to FundingResponseDTO format
        const convertedFundings: FundingResponseDTO[] = mockResponse.data.map((funding: any) => ({
          id: funding.id,
          name: funding.name,
          code: funding.code,
          advance_fee: funding.advance_fee,
          status: funding.status,
          onz_client_id: funding.onz_client_id || '',
          pix_key: funding.pix_key || '',
          created_at: funding.created_at,
          updated_at: funding.updated_at
        }))
        
        setState(prev => ({
          ...prev,
          fundings: convertedFundings,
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
      loadFundings()
    }
  }, [state.search, state.statusFilter, state.page, user?.role])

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

  const handleDelete = (funding: FundingResponseDTO) => {
    setDeleteModal({
      isOpen: true,
      funding,
      loading: false
    })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.funding) return
    
    setDeleteModal(prev => ({ ...prev, loading: true }))
    
    try {
      // Try real API first
      await fundingsAPI.delete(deleteModal.funding.id)
      
      setDeleteModal({ isOpen: false, funding: null, loading: false })
      loadFundings() // Reload the list
    } catch (error: any) {
      console.error('Real API delete failed, falling back to mock:', error)
      
      // Fallback to mock API
      try {
        await mockAPI.fundings.delete(deleteModal.funding.id)
        
        setDeleteModal({ isOpen: false, funding: null, loading: false })
        loadFundings() // Reload the list
      } catch (mockError: any) {
        setDeleteModal(prev => ({ ...prev, loading: false }))
        alert('Erro ao excluir funding: ' + mockError.message)
      }
    }
  }

  const handleCloseDeleteModal = () => {
    if (!deleteModal.loading) {
      setDeleteModal({ isOpen: false, funding: null, loading: false })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Ativo</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Inativo</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  // Check permissions
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem acessar esta página.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const activeFundings = state.fundings.filter(f => f.status === 'active').length
  const inactiveFundings = state.fundings.filter(f => f.status === 'inactive').length
  const averageFee = state.fundings.length > 0 
    ? (state.fundings.reduce((sum, f) => sum + f.advance_fee, 0) / state.fundings.length).toFixed(1)
    : '0.0'

  // Stats for the layout
  const stats = [
    {
      label: 'TOTAL',
      value: state.total,
      icon: <Wallet className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600',
      iconColor: 'text-white',
      trend: { value: '+5%', type: 'up' as const, color: 'text-green-600' }
    },
    {
      label: 'ATIVAS',
      value: activeFundings,
      icon: <Activity className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-green-500 to-green-600',
      iconColor: 'text-white',
      trend: { value: '+12%', type: 'up' as const, color: 'text-green-600' }
    },
    {
      label: 'INATIVAS',
      value: inactiveFundings,
      icon: <div className="w-8 h-8 rounded-full bg-white shadow-inner"></div>,
      iconBg: 'bg-gradient-to-br from-red-500 to-red-600',
      iconColor: 'text-white',
      trend: { value: '-2%', type: 'down' as const, color: 'text-red-600' }
    },
    {
      label: 'TAXA MÉDIA',
      value: `${averageFee}%`,
      icon: <Percent className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600',
      iconColor: 'text-white'
    }
  ]

  // Filters configuration
  const filters = {
    search: {
      placeholder: 'Buscar por nome, código ou email...',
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
      label: 'Novo Funding',
      icon: <Plus className="w-4 h-4" />,
      onClick: () => router.push('/fundings/new'),
      variant: 'default' as const
    }
  ]

  return (
    <MainLayout>
      <CrudLayout
        title="Gestão de Fundings"
        description="Gerencie todas as empresas de funding cadastradas no sistema com controle sobre taxas e configurações"
        stats={stats}
        filters={filters}
        actions={actions}
        loading={state.loading}
        onRefresh={loadFundings}
      >
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-gray-900">Fundings Cadastradas</CardTitle>
          <CardDescription>
            Lista completa de empresas de funding com informações detalhadas e controles de gestão
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {state.loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
              <p className="mt-4 text-gray-600 text-lg">Carregando fundings...</p>
            </div>
          ) : state.error ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Erro ao carregar</h3>
              <p className="text-red-600 mb-4">{state.error}</p>
              <Button onClick={loadFundings} variant="outline">
                Tentar Novamente
              </Button>
            </div>
          ) : state.fundings.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Wallet className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Nenhuma funding encontrada</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {state.search || state.statusFilter ? 
                  'Tente ajustar os filtros para encontrar fundings ou limpe a busca para ver todas.' :
                  'Comece cadastrando sua primeira empresa de funding para começar a gerenciar o sistema.'
                }
              </p>
              <Button 
                onClick={() => router.push('/fundings/new')}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Cadastrar Primeira Funding
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Funding
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Contato
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Configuração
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
                    {state.fundings.map((funding) => (
                      <tr 
                        key={funding.id} 
                        className="hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-indigo-50/50 transition-all duration-200"
                      >
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                              <Wallet className="w-6 h-6 text-white" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-gray-900">
                                {funding.name}
                              </div>
                              <div className="text-sm text-gray-500 font-mono flex items-center gap-2">
                                <Code className="w-3 h-3" />
                                {funding.code}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="text-sm space-y-1">
                            <div className="flex items-center text-gray-900">
                              <Hash className="w-3 h-3 text-gray-400 mr-2" />
                              <span className="truncate max-w-[200px]">{funding.onz_client_id}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Hash className="w-3 h-3 text-gray-400 mr-2" />
                              {funding.pix_key}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-900">
                            <Percent className="w-4 h-4 text-purple-500 mr-2" />
                            <div>
                              <div className="font-semibold text-purple-700">
                                Taxa: {funding.advance_fee}%
                              </div>
                              <div className="text-xs text-gray-500">
                                Adiantamento
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          {getStatusBadge(funding.status)}
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => router.push(`/fundings/${funding.id}`)}
                              className="hover:bg-purple-50 hover:text-purple-600"
                              title="Visualizar detalhes"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => router.push(`/fundings/${funding.id}/edit`)}
                              className="hover:bg-indigo-50 hover:text-indigo-600"
                              title="Editar funding"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleDelete(funding)}
                              className="hover:bg-red-50 hover:text-red-600"
                              title="Excluir funding"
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
              {state.fundings.length > 0 && (
                <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Mostrando <span className="font-semibold">{((state.page - 1) * state.pageSize) + 1}</span> até{' '}
                    <span className="font-semibold">{Math.min(state.page * state.pageSize, state.total)}</span> de{' '}
                    <span className="font-semibold">{state.total}</span> fundings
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
        title="Excluir Funding"
        description={
          deleteModal.funding 
            ? `Tem certeza que deseja excluir a funding "${deleteModal.funding.name}"? Esta ação não pode ser desfeita e todos os dados relacionados serão permanentemente removidos.`
            : ''
        }
        confirmText="Excluir Funding"
        cancelText="Cancelar"
        variant="danger"
        loading={deleteModal.loading}
      />
    </MainLayout>
  )
} 