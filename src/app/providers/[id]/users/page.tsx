'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Trash2, 
  UserPlus,
  Users,
  Shield,
  Mail,
  Phone
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { providerUsersAPI } from '@/lib/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table } from '@/components/ui/table'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import MainLayout from '@/components/layout/main-layout'
import CrudLayout from '@/components/layout/crud-layout'

interface ProviderUser {
  id: string
  name: string
  email: string
  active: boolean
  last_login_at?: string
  created_at: string
}

export default function ProviderUsersPage() {
  const { user: authUser } = useAuthStore()
  const router = useRouter()
  const params = useParams()
  const providerId = params.id as string
  
  const [users, setUsers] = useState<ProviderUser[]>([])
  const [allUsers, setAllUsers] = useState<ProviderUser[]>([]) // Para estatísticas
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    user: null as ProviderUser | null,
    loading: false
  })

  // Carregar dados da API
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true)
        
        if (!providerId) {
          console.error('Parceiro ID não encontrado')
          setLoading(false)
          return
        }
        
        const params = {
          page,
          limit: pageSize,
          search: search || undefined,
          active: statusFilter === 'ACTIVE' ? true : statusFilter === 'INACTIVE' ? false : undefined
        }
        
        // Carregar usuários com filtros
        const data: any = await providerUsersAPI.list(providerId, params)
        setUsers(data.users || data.items || [])
        setTotal(data.total || 0)
        
        // Para estatísticas, carregar todos os usuários (sem filtros)
        const statsData: any = await providerUsersAPI.list(providerId, { limit: 1000 })
        setAllUsers(statsData.users || statsData.items || [])
        
      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
        setUsers([])
        setAllUsers([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
    }
    
    if (providerId) {
      loadUsers()
    }
  }, [search, statusFilter, page, providerId])

  const handleCreateUser = () => {
    router.push(`/providers/${providerId}/users/new`)
  }

  const handleEditUser = (userId: string) => {
    router.push(`/providers/${providerId}/users/${userId}/edit`)
  }

  const handleDeleteUser = (user: ProviderUser) => {
    setDeleteModal({ isOpen: true, user, loading: false })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.user || !providerId) return
    
    setDeleteModal(prev => ({ ...prev, loading: true }))
    
    try {
      await providerUsersAPI.delete(providerId, deleteModal.user.id)
      
      // Atualizar estado local
      setUsers(prev => prev.map(u => 
        u.id === deleteModal.user!.id 
          ? { ...u, active: false }
          : u
      ))
      
      setAllUsers(prev => prev.map(u => 
        u.id === deleteModal.user!.id 
          ? { ...u, active: false }
          : u
      ))
      
      setDeleteModal({ isOpen: false, user: null, loading: false })
    } catch (error) {
      console.error('Erro ao desativar usuário:', error)
      setDeleteModal(prev => ({ ...prev, loading: false }))
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando usuários...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <CrudLayout
        title="Usuários do Parceiro"
        description="Gerencie os usuários com acesso ao sistema do parceiro"
        stats={[
          {
            label: 'Total de Usuários',
            value: allUsers.length,
            icon: <Users className="w-6 h-6" />,
            color: 'bg-gradient-to-br from-purple-500 to-pink-600'
          },
          {
            label: 'Usuários Ativos',
            value: allUsers.filter(u => u.active).length,
            icon: <Shield className="w-6 h-6" />,
            color: 'bg-gradient-to-br from-green-500 to-emerald-600'
          },
          {
            label: 'Usuários Inativos',
            value: allUsers.filter(u => !u.active).length,
            icon: <Shield className="w-6 h-6" />,
            color: 'bg-gradient-to-br from-gray-500 to-gray-600'
          }
        ]}
        filters={{
          search: {
            placeholder: 'Buscar por nome ou email...',
            value: search,
            onChange: setSearch
          },
          buttons: [
            {
              label: 'Todos os status',
              active: statusFilter === '',
              onClick: () => setStatusFilter('')
            },
            {
              label: 'Ativos',
              active: statusFilter === 'ACTIVE',
              onClick: () => setStatusFilter('ACTIVE')
            },
            {
              label: 'Inativos',
              active: statusFilter === 'INACTIVE',
              onClick: () => setStatusFilter('INACTIVE')
            }
          ]
        }}
        actions={[
          {
            label: 'Novo Usuário',
            icon: <UserPlus className="w-4 h-4" />,
            onClick: handleCreateUser,
            variant: 'default'
          }
        ]}
      >
        <div className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    USUÁRIO
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CONTATO
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    STATUS
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    AÇÕES
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((providerUser) => (
                  <tr key={providerUser.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {providerUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{providerUser.name}</div>
                          <div className="text-sm text-gray-500">ID: {providerUser.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{providerUser.email}</div>
                      <div className="text-sm text-gray-500">
                        Criado em: {new Date(providerUser.created_at).toLocaleDateString('pt-BR')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge
                        variant={providerUser.active ? 'default' : 'outline'}
                        className={`text-xs ${
                          providerUser.active 
                            ? 'bg-green-100 text-green-800 border-green-200' 
                            : 'bg-gray-100 text-gray-800 border-gray-200'
                        }`}
                      >
                        {providerUser.active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditUser(providerUser.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteUser(providerUser)}
                          disabled={providerUser.id === authUser?.id}
                          className={`h-8 w-8 p-0 ${
                            providerUser.id === authUser?.id
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-red-600 hover:text-red-700 hover:bg-red-50'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          
          {/* Pagination */}
          {users.length > 0 && (
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Mostrando <span className="font-semibold">{((page - 1) * pageSize) + 1}</span> até{' '}
                <span className="font-semibold">{Math.min(page * pageSize, total)}</span> de{' '}
                <span className="font-semibold">{total}</span> usuários
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900"
                >
                  Anterior
                </Button>
                <span className="text-sm text-gray-700 px-3 py-1 bg-white rounded border">
                  {page} de {Math.ceil(total / pageSize)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= Math.ceil(total / pageSize)}
                  className="border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900"
                >
                  Próxima
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        <ConfirmationModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, user: null, loading: false })}
          onConfirm={handleConfirmDelete}
          title="Confirmar Desativação"
          description={`Tem certeza que deseja desativar o usuário "${deleteModal.user?.name}"? O usuário não poderá mais acessar o sistema, mas os dados serão mantidos.`}
          confirmText="Desativar"
          cancelText="Cancelar"
          variant="danger"
        />
      </CrudLayout>
    </MainLayout>
  )
}

