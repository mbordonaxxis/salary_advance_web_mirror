'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Calendar,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { fundingUsersAPI } from '@/lib/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import MainLayout from '@/components/layout/main-layout'
import CrudLayout from '@/components/layout/crud-layout'
import ConfirmationModal from '@/components/ui/confirmation-modal'

interface FundingUser {
  id: string
  name: string
  email: string
  active: boolean
  last_login_at?: string
  created_at: string
}

interface FundingUsersResponse {
  Users: FundingUser[]
  Total: number
}

export default function FundingUsersPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [users, setUsers] = useState<FundingUser[]>([])
  const [allUsers, setAllUsers] = useState<FundingUser[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [userToDelete, setUserToDelete] = useState<FundingUser | null>(null)


  useEffect(() => {
    if (user) {
      loadUsers()
    }
  }, [user])

  const loadUsers = async () => {
    try {
      setLoading(true)
      
      if (!user?.funding_id) {
        console.error('Funding ID não encontrado')
        setLoading(false)
        return
      }
      
      const response = await fundingUsersAPI.list(user.funding_id) as FundingUsersResponse
      setUsers(response.Users || [])
      setAllUsers(response.Users || [])
      setTotal(response.Total || 0)
      
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesActive = activeFilter === 'all' || 
                         (activeFilter === 'active' && user.active) ||
                         (activeFilter === 'inactive' && !user.active)
    return matchesSearch && matchesActive
  })

  const paginatedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize)

  const stats = {
    total: allUsers.length,
    active: allUsers.filter(u => u.active).length,
    inactive: allUsers.filter(u => !u.active).length
  }

  const handleDelete = (user: FundingUser) => {
    setUserToDelete(user)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!userToDelete || !user?.funding_id) return

    try {
      await fundingUsersAPI.delete(user.funding_id, userToDelete.id)
      
      // Atualizar lista local
      setUsers(users.filter(u => u.id !== userToDelete.id))
      setAllUsers(allUsers.filter(u => u.id !== userToDelete.id))
      setTotal(total - 1)
      
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
    } finally {
      setShowDeleteModal(false)
      setUserToDelete(null)
    }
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

  return (
    <MainLayout>
      <CrudLayout
        title="Usuários do Funding"
        description="Gerencie os usuários associados ao seu funding"
        stats={[
          {
            label: 'Total de Usuários',
            value: stats.total,
            icon: <Users className="w-6 h-6" />,
            color: 'bg-gradient-to-br from-purple-500 to-pink-600'
          },
          {
            label: 'Usuários Ativos',
            value: stats.active,
            icon: <CheckCircle className="w-6 h-6" />,
            color: 'bg-gradient-to-br from-green-500 to-emerald-600'
          },
          {
            label: 'Usuários Inativos',
            value: stats.inactive,
            icon: <XCircle className="w-6 h-6" />,
            color: 'bg-gradient-to-br from-gray-500 to-gray-600'
          }
        ]}
        filters={{
          search: {
            placeholder: 'Buscar por nome ou email...',
            value: searchTerm,
            onChange: setSearchTerm
          },
          buttons: [
            {
              label: 'Todos',
              active: activeFilter === 'all',
              onClick: () => setActiveFilter('all')
            },
            {
              label: 'Ativos',
              active: activeFilter === 'active',
              onClick: () => setActiveFilter('active')
            },
            {
              label: 'Inativos',
              active: activeFilter === 'inactive',
              onClick: () => setActiveFilter('inactive')
            }
          ]
        }}
        actions={[
          {
            label: 'Novo Usuário',
            icon: <UserPlus className="w-4 h-4" />,
            onClick: () => router.push('/funding/users/new'),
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
                {paginatedUsers.map((fundingUser) => (
                  <tr key={fundingUser.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {fundingUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{fundingUser.name}</div>
                          <div className="text-sm text-gray-500">ID: {fundingUser.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{fundingUser.email}</div>
                      <div className="text-sm text-gray-500">
                        Criado em: {new Date(fundingUser.created_at).toLocaleDateString('pt-BR')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge
                        variant={fundingUser.active ? 'default' : 'outline'}
                        className={`text-xs ${
                          fundingUser.active 
                            ? 'bg-green-100 text-green-800 border-green-200' 
                            : 'bg-gray-100 text-gray-800 border-gray-200'
                        }`}
                      >
                        {fundingUser.active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/funding/users/${fundingUser.id}/edit`)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(fundingUser)}
                          disabled={fundingUser.id === user?.id}
                          className={`h-8 w-8 p-0 ${
                            fundingUser.id === user?.id 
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
          {paginatedUsers.length > 0 && (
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
      </CrudLayout>

      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Desativar Usuário"
        description={`Tem certeza que deseja desativar o usuário "${userToDelete?.name}"? Esta ação pode ser revertida editando o usuário.`}
        confirmText="Desativar"
        cancelText="Cancelar"
      />
    </MainLayout>
  )
}
