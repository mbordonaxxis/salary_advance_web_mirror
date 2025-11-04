'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Handshake, 
  Mail, 
  Phone, 
  MapPin, 
  User, 
  Edit,
  ArrowLeft,
  Code,
  Hash,
  CreditCard,
  Building2,
  Activity,
  Calendar,
  Users
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { providersAPI } from '@/lib/client'
import { ProviderResponseDTO } from '@/types'
import ProviderCompaniesManager from '@/components/provider-companies-manager'

interface ProviderDetailsState {
  provider: ProviderResponseDTO | null
  loading: boolean
  error: string | null
}

export default function ProviderDetailsPage() {
  const { user } = useAuthStore()
  const params = useParams()
  const router = useRouter()
  const providerId = params.id as string

  const [state, setState] = useState<ProviderDetailsState>({
    provider: null,
    loading: true,
    error: null
  })

  const loadProvider = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const response = await providersAPI.get(providerId) as any
      const provider = response.data || response
      setState(prev => ({
        ...prev,
        provider,
        loading: false
      }))
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message,
        loading: false
      }))
    }
  }

  useEffect(() => {
    if (providerId) {
      loadProvider()
    }
  }, [providerId])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Ativo</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Inativo</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">{status}</Badge>
    }
  }

  if (state.loading) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64 bg-gray-300 rounded"></div>
              <div className="h-64 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (state.error) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Erro ao carregar provider</h1>
            <p className="text-gray-600 mb-4">{state.error}</p>
            <Button onClick={() => router.back()}>Voltar</Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!state.provider) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Provider não encontrado</h1>
            <Button onClick={() => router.back()}>Voltar</Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  const provider = state.provider

  return (
    <MainLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{provider.name}</h1>
              <p className="text-gray-600">Detalhes do provider</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(user?.role === 'ADMIN' || user?.role === 'PROVIDER') && (
              <Button
                onClick={() => router.push(`/providers/${provider.id}/users`)}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Users className="w-4 h-4 mr-2" />
                Usuários
              </Button>
            )}
            {user?.role === 'ADMIN' && (
              <Button
                onClick={() => router.push(`/providers/${provider.id}/edit`)}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informações Básicas */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg">
                  <Handshake className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Informações Básicas
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Dados principais do provider</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Handshake className="w-4 h-4 text-orange-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Nome</p>
                    <p className="text-sm text-gray-600">{provider.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Code className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Código</p>
                    <p className="text-sm text-gray-600 font-mono">{provider.code}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Hash className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">CNPJ</p>
                    <p className="text-sm text-gray-600 font-mono">{provider.document}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Mail className="w-4 h-4 text-purple-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <p className="text-sm text-gray-600">{provider.email}</p>
                  </div>
                </div>

                {provider.phone && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Phone className="w-4 h-4 text-teal-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Telefone</p>
                      <p className="text-sm text-gray-600">{provider.phone}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Status</p>
                    <div className="mt-1">{getStatusBadge(provider.status)}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Endereço */}
          {(provider.address || provider.city || provider.state || provider.zip_code) && (
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900">
                      Endereço
                    </CardTitle>
                    <p className="text-gray-600 text-sm">Localização</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {provider.address && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <MapPin className="w-4 h-4 text-red-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Endereço</p>
                        <p className="text-sm text-gray-600">{provider.address}</p>
                      </div>
                    </div>
                  )}

                  {(provider.city || provider.state) && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Cidade/Estado</p>
                        <p className="text-sm text-gray-600">
                          {provider.city}{provider.city && provider.state && ', '}{provider.state}
                        </p>
                      </div>
                    </div>
                  )}

                  {provider.zip_code && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <Hash className="w-4 h-4 text-purple-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">CEP</p>
                        <p className="text-sm text-gray-600">{provider.zip_code}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Dados Bancários */}
          {(provider.bank_code || provider.bank_name || provider.agency || provider.account || provider.bns_provider_id) && (
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                    <CreditCard className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900">
                      Dados Bancários
                    </CardTitle>
                    <p className="text-gray-600 text-sm">Informações financeiras</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {provider.bank_code && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <Hash className="w-4 h-4 text-blue-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Código do Banco</p>
                        <p className="text-sm text-gray-600 font-mono">{provider.bank_code}</p>
                      </div>
                    </div>
                  )}

                  {provider.bank_name && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <Building2 className="w-4 h-4 text-indigo-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Nome do Banco</p>
                        <p className="text-sm text-gray-600">{provider.bank_name}</p>
                      </div>
                    </div>
                  )}

                  {provider.agency && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <Hash className="w-4 h-4 text-green-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Agência</p>
                        <p className="text-sm text-gray-600">{provider.agency}</p>
                      </div>
                    </div>
                  )}

                  {provider.account && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <CreditCard className="w-4 h-4 text-purple-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Conta</p>
                        <p className="text-sm text-gray-600">{provider.account}</p>
                      </div>
                    </div>
                  )}

                  {provider.account_type && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <CreditCard className="w-4 h-4 text-orange-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Tipo de Conta</p>
                        <p className="text-sm text-gray-600">{provider.account_type === 'checking' ? 'Corrente' : 'Poupança'}</p>
                      </div>
                    </div>
                  )}

                  {provider.bns_provider_id && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <Hash className="w-4 h-4 text-teal-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Número Conta BNS</p>
                        <p className="text-sm text-gray-600 font-mono">{provider.bns_provider_id}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Responsável */}
          {(provider.responsible_name || provider.responsible_email || provider.responsible_phone || provider.responsible_role) && (
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900">
                      Responsável
                    </CardTitle>
                    <p className="text-gray-600 text-sm">Contato responsável</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {provider.responsible_name && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <User className="w-4 h-4 text-purple-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Nome</p>
                        <p className="text-sm text-gray-600">{provider.responsible_name}</p>
                      </div>
                    </div>
                  )}

                  {provider.responsible_role && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <User className="w-4 h-4 text-indigo-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Cargo</p>
                        <p className="text-sm text-gray-600">{provider.responsible_role}</p>
                      </div>
                    </div>
                  )}

                  {provider.responsible_email && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <Mail className="w-4 h-4 text-orange-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Email</p>
                        <p className="text-sm text-gray-600">{provider.responsible_email}</p>
                      </div>
                    </div>
                  )}

                  {provider.responsible_phone && (
                    <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                      <Phone className="w-4 h-4 text-teal-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Telefone</p>
                        <p className="text-sm text-gray-600">{provider.responsible_phone}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Informações Adicionais */}
        <div className="mt-6">
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center shadow-lg">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Informações Adicionais
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Dados técnicos</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Criado em</p>
                    <p className="text-sm text-gray-600">
                      {new Date(provider.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Calendar className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Atualizado em</p>
                    <p className="text-sm text-gray-600">
                      {new Date(provider.updated_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Empresas Associadas - Apenas para ADMIN */}
        {user?.role === 'ADMIN' && (
          <div className="mt-6">
            <ProviderCompaniesManager providerId={providerId} />
          </div>
        )}
      </div>
    </MainLayout>
  )
}
