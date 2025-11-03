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
  Building2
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
      case 'suspended':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Suspenso</Badge>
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
          {user?.role === 'ADMIN' && (
            <Button
              onClick={() => router.push(`/providers/${provider.id}/edit`)}
              className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white"
            >
              <Edit className="w-4 h-4 mr-2" />
              Editar Provider
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Handshake className="w-5 h-5 text-orange-600" />
                Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-1">Nome</p>
                <p className="text-gray-900">{provider.name}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-1">Código</p>
                <p className="text-gray-900 font-mono flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  {provider.code}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-1">CNPJ</p>
                <p className="text-gray-900 font-mono">{provider.document}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-1">Status</p>
                {getStatusBadge(provider.status)}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-1">Email</p>
                <p className="text-gray-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {provider.email}
                </p>
              </div>
              {provider.phone && (
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Telefone</p>
                  <p className="text-gray-900 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {provider.phone}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Address */}
          {(provider.address || provider.city || provider.state) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  Endereço
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {provider.address && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Endereço</p>
                    <p className="text-gray-900">{provider.address}</p>
                  </div>
                )}
                {provider.city && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Cidade</p>
                    <p className="text-gray-900">{provider.city}</p>
                  </div>
                )}
                {provider.state && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Estado</p>
                    <p className="text-gray-900">{provider.state}</p>
                  </div>
                )}
                {provider.zip_code && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">CEP</p>
                    <p className="text-gray-900">{provider.zip_code}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Bank Information */}
          {(provider.bank_code || provider.bank_name || provider.agency || provider.account || provider.bns_provider_id) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  Dados Bancários
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {provider.bank_code && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Código do Banco</p>
                    <p className="text-gray-900">{provider.bank_code}</p>
                  </div>
                )}
                {provider.bank_name && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Nome do Banco</p>
                    <p className="text-gray-900">{provider.bank_name}</p>
                  </div>
                )}
                {provider.agency && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Agência</p>
                    <p className="text-gray-900">{provider.agency}</p>
                  </div>
                )}
                {provider.account && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Conta</p>
                    <p className="text-gray-900">{provider.account}</p>
                  </div>
                )}
                {provider.account_type && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Tipo de Conta</p>
                    <p className="text-gray-900">{provider.account_type === 'checking' ? 'Corrente' : 'Poupança'}</p>
                  </div>
                )}
                {provider.bns_provider_id && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Número Conta BNS</p>
                    <p className="text-gray-900 font-mono flex items-center gap-2">
                      <Hash className="w-4 h-4" />
                      {provider.bns_provider_id}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Responsible Person */}
          {(provider.responsible_name || provider.responsible_email || provider.responsible_phone) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-purple-600" />
                  Responsável
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {provider.responsible_name && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Nome</p>
                    <p className="text-gray-900">{provider.responsible_name}</p>
                  </div>
                )}
                {provider.responsible_role && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Cargo</p>
                    <p className="text-gray-900">{provider.responsible_role}</p>
                  </div>
                )}
                {provider.responsible_email && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Email</p>
                    <p className="text-gray-900 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {provider.responsible_email}
                    </p>
                  </div>
                )}
                {provider.responsible_phone && (
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">Telefone</p>
                    <p className="text-gray-900 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {provider.responsible_phone}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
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

