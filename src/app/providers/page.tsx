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
  Handshake, 
  Plus, 
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Code,
  Activity,
  Ban
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { providersAPI } from '@/lib/client'
import { ProviderResponseDTO } from '@/types'

interface ProvidersPageState {
  providers: ProviderResponseDTO[]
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
  provider: ProviderResponseDTO | null
  loading: boolean
}

function asArray(resp: any): any[] {
  if (Array.isArray(resp)) return resp
  if (Array.isArray(resp?.data)) return resp.data
  if (Array.isArray(resp?.items)) return resp.items
  if (Array.isArray(resp?.data?.items)) return resp.data.items
  return []
}
function asTotal(resp: any, fallbackLen: number): number {
  return resp?.total ?? resp?.data?.total ?? fallbackLen
}

export default function ProvidersPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  const [state, setState] = useState<ProvidersPageState>({
    providers: [],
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
    provider: null,
    loading: false
  })

  const loadProviders = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    try {
      const params = {
        search: state.search,
        status: state.statusFilter,
        page: state.page,
        pageSize: state.pageSize
      }
      const resp: any = await providersAPI.list(params)
      const data = asArray(resp)
      const total = asTotal(resp, data.length)
      setState(prev => ({ ...prev, providers: data, total, loading: false }))
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error.message, loading: false }))
    }
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadProviders()
    }
  }, [state.search, state.statusFilter, state.page, user?.role])

  const handleSearch = (value: string) => setState(prev => ({ ...prev, search: value, page: 1 }))
  const handleStatusFilter = (status: string) => setState(prev => ({ ...prev, statusFilter: status === prev.statusFilter ? '' : status, page: 1 }))

  const handleDelete = (provider: ProviderResponseDTO) => setDeleteModal({ isOpen: true, provider, loading: false })

  const handleConfirmDelete = async () => {
    if (!deleteModal.provider) return
    setDeleteModal(prev => ({ ...prev, loading: true }))
    try {
      await providersAPI.delete(deleteModal.provider.id)
      setDeleteModal({ isOpen: false, provider: null, loading: false })
      loadProviders()
    } catch (error: any) {
      setDeleteModal(prev => ({ ...prev, loading: false }))
      alert('Erro ao excluir provider: ' + error.message)
    }
  }

  const handleCloseDeleteModal = () => { if (!deleteModal.loading) setDeleteModal({ isOpen: false, provider: null, loading: false }) }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-100 text-green-700 border-green-200">Ativo</Badge>
      case 'inactive': return <Badge className="bg-red-100 text-red-700 border-red-200">Inativo</Badge>
      case 'suspended': return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Suspenso</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  // Redirect if not admin
  if (user?.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Handshake className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem acessar esta página.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const activeProviders = (state.providers || []).filter((p: any) => p.status === 'active').length
  const inactiveProviders = (state.providers || []).filter((p: any) => p.status === 'inactive').length
  const suspendedProviders = (state.providers || []).filter((p: any) => p.status === 'suspended').length

  // Stats for the layout
  const stats = [
    {
      label: 'TOTAL',
      value: state.total,
      icon: <Handshake className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-orange-500 to-orange-600',
      iconColor: 'text-white',
      trend: { value: '+5%', type: 'up' as const, color: 'text-green-600' }
    },
    {
      label: 'ATIVOS',
      value: activeProviders,
      icon: <Activity className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-green-500 to-green-600',
      iconColor: 'text-white',
      trend: { value: '+8%', type: 'up' as const, color: 'text-green-600' }
    },
    {
      label: 'INATIVOS',
      value: inactiveProviders,
      icon: <div className="w-8 h-8 rounded-full bg-white shadow-inner"></div>,
      iconBg: 'bg-gradient-to-br from-red-500 to-red-600',
      iconColor: 'text-white',
      trend: { value: '-2%', type: 'down' as const, color: 'text-red-600' }
    },
    {
      label: 'SUSPENSOS',
      value: suspendedProviders,
      icon: <Ban className="w-8 h-8" />,
      iconBg: 'bg-gradient-to-br from-yellow-500 to-yellow-600',
      iconColor: 'text-white'
    }
  ]

  // Filters configuration
  const filters = {
    search: {
      placeholder: 'Buscar por nome, código, CNPJ ou email...',
      value: state.search,
      onChange: handleSearch
    },
    buttons: [
      {
        label: 'Ativos',
        active: state.statusFilter === 'active',
        onClick: () => handleStatusFilter('active')
      },
      {
        label: 'Inativos',
        active: state.statusFilter === 'inactive',
        onClick: () => handleStatusFilter('inactive')
      },
      {
        label: 'Suspensos',
        active: state.statusFilter === 'suspended',
        onClick: () => handleStatusFilter('suspended')
      }
    ]
  }

  // Actions configuration
  const actions = [
    {
      label: 'Novo Provider',
      icon: <Plus className="w-4 h-4" />,
      onClick: () => window.location.href = '/providers/new',
      variant: 'default' as const
    }
  ]

  return (
    <MainLayout>
      <CrudLayout
        title="Gestão de Providers"
        description="Gerencie todos os providers cadastrados no sistema com controle total sobre configurações e status"
        stats={stats}
        filters={filters}
        actions={actions}
        loading={state.loading}
        onRefresh={loadProviders}
      >
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-gray-900">Providers Cadastrados</CardTitle>
          <CardDescription className="text-gray-700">
            Lista completa de providers com informações detalhadas e controles de gestão
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {state.loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
              <p className="mt-4 text-gray-600 text-lg">Carregando providers...</p>
            </div>
          ) : state.error ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Handshake className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Erro ao carregar</h3>
              <p className="text-red-600 mb-4">{state.error}</p>
              <Button onClick={loadProviders} variant="outline">
                Tentar Novamente
              </Button>
            </div>
          ) : state.providers.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Handshake className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Nenhum provider encontrado</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {state.search || state.statusFilter ? 
                  'Tente ajustar os filtros para encontrar providers ou limpe a busca para ver todos.' :
                  'Comece cadastrando seu primeiro provider para começar a gerenciar o sistema.'
                }
              </p>
              <Button 
                onClick={() => router.push('/providers/new')}
                className="bg-gradient-to-r from-orange-600 to-red-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Cadastrar Primeiro Provider
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Provider
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Contato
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
                    {state.providers.map((provider) => (
                      <tr 
                        key={provider.id} 
                        className="hover:bg-gradient-to-r hover:from-orange-50/50 hover:to-red-50/50 transition-all duration-200"
                      >
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25">
                              <Handshake className="w-6 h-6 text-white" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-gray-900">
                                {provider.name}
                              </div>
                              <div className="text-sm text-gray-500 font-mono flex items-center gap-2">
                                <Code className="w-3 h-3" />
                                {provider.code}
                              </div>
                              <div className="text-xs text-gray-400 font-mono mt-1">
                                {provider.document}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="text-sm space-y-1">
                            <div className="flex items-center text-gray-900">
                              <Mail className="w-3 h-3 text-gray-400 mr-2" />
                              <span className="truncate max-w-[200px]">{provider.email}</span>
                            </div>
                            {provider.phone && (
                              <div className="flex items-center text-gray-600">
                                <Phone className="w-3 h-3 text-gray-400 mr-2" />
                                {provider.phone}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          {getStatusBadge(provider.status)}
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => router.push(`/providers/${provider.id}`)}
                              className="hover:bg-orange-50 hover:text-orange-600"
                              title="Visualizar detalhes"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => window.location.href = `/providers/${provider.id}/edit`}
                              className="hover:bg-red-50 hover:text-red-600"
                              title="Editar provider"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleDelete(provider)}
                              className="hover:bg-red-50 hover:text-red-600"
                              title="Excluir provider"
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
              {state.providers.length > 0 && (
                <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Mostrando <span className="font-semibold">{((state.page - 1) * state.pageSize) + 1}</span> até{' '}
                    <span className="font-semibold">{Math.min(state.page * state.pageSize, state.total)}</span> de{' '}
                    <span className="font-semibold">{state.total}</span> providers
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setState(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={state.page === 1}
                      className="border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900"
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
                      className="border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900"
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
        title="Excluir Provider"
        description={
          deleteModal.provider 
            ? `Tem certeza que deseja excluir o provider "${deleteModal.provider.name}"? Esta ação não pode ser desfeita e todos os dados relacionados serão permanentemente removidos.`
            : ''
        }
        confirmText="Excluir Provider"
        cancelText="Cancelar"
        variant="danger"
        loading={deleteModal.loading}
      />
    </MainLayout>
  )
}

