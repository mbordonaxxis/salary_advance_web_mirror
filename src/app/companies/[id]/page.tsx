'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  User, 
  Calendar,
  Edit,
  ArrowLeft,
  Activity,
  Percent,
  Hash,
  Code,
  Handshake
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { companiesAPI, providersAPI } from '@/lib/client'
import { CompanyResponseDTO, ProviderResponseDTO } from '@/types'
import CompanyFundingViewer from '@/components/company-funding-viewer'
import CompanyBnsAccountCard from '@/components/company/company-bns-account-card'

interface CompanyDetailsState {
  company: CompanyResponseDTO | null
  loading: boolean
  error: string | null
  provider: ProviderResponseDTO | null
}

export default function CompanyDetailsPage() {
  const { user } = useAuthStore()
  const params = useParams()
  const router = useRouter()
  const companyId = params.id as string

  const [state, setState] = useState<CompanyDetailsState>({
    company: null,
    loading: true,
    error: null,
    provider: null
  })

  const loadCompany = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const response = await companiesAPI.get(companyId) as any
      const company = response.data || response
      
      // Load provider if company has provider_id
      let provider = null
      if (company.provider_id) {
        try {
          const providerResponse: any = await providersAPI.get(company.provider_id)
          provider = providerResponse?.data || providerResponse
        } catch (err: any) {
          console.error('Erro ao carregar provider:', err)
          // Continue without provider info - não bloquear a página por causa disso
          // Se for erro 404 ou 500, apenas logar e continuar
        }
      }
      
      setState(prev => ({
        ...prev,
        company,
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
    if (companyId) {
      loadCompany()
    }
  }, [companyId])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Ativo</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Inativo</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Pendente</Badge>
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
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Erro ao carregar empresa</h1>
            <p className="text-gray-600 mb-4">{state.error}</p>
            <Button onClick={() => router.back()}>Voltar</Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!state.company) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Empresa não encontrada</h1>
            <Button onClick={() => router.back()}>Voltar</Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  const company = state.company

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
              <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
              <p className="text-gray-600">Detalhes da empresa</p>
            </div>
          </div>
          <Button
            onClick={() => router.push(`/companies/${company.id}/edit`)}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informações Básicas */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Informações Básicas
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Dados principais da empresa</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Nome</p>
                    <p className="text-sm text-gray-600">{company.name}</p>
                  </div>
                </div>

                {company.trade_name && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Code className="w-4 h-4 text-purple-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Nome Fantasia</p>
                      <p className="text-sm text-gray-600">{company.trade_name}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Hash className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">CNPJ</p>
                    <p className="text-sm text-gray-600 font-mono">{company.cnpj}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Mail className="w-4 h-4 text-orange-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <p className="text-sm text-gray-600">{company.email}</p>
                  </div>
                </div>

                {company.phone && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Phone className="w-4 h-4 text-teal-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Telefone</p>
                      <p className="text-sm text-gray-600">{company.phone}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Status</p>
                    <div className="mt-1">{getStatusBadge(company.status)}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Endereço e Responsável */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Endereço e Responsável
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Localização e contato</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                {company.address && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <MapPin className="w-4 h-4 text-red-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Endereço</p>
                      <p className="text-sm text-gray-600">{company.address}</p>
                    </div>
                  </div>
                )}

                {(company.city || company.state) && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Cidade/Estado</p>
                      <p className="text-sm text-gray-600">
                        {company.city}{company.city && company.state && ', '}{company.state}
                      </p>
                    </div>
                  </div>
                )}

                {company.zip_code && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Hash className="w-4 h-4 text-purple-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">CEP</p>
                      <p className="text-sm text-gray-600">{company.zip_code}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <User className="w-4 h-4 text-indigo-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Responsável</p>
                    <p className="text-sm text-gray-600">{company.responsible_name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Mail className="w-4 h-4 text-orange-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Email do Responsável</p>
                    <p className="text-sm text-gray-600">{company.responsible_email}</p>
                  </div>
                </div>

                {company.responsible_phone && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Phone className="w-4 h-4 text-teal-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Telefone do Responsável</p>
                      <p className="text-sm text-gray-600">{company.responsible_phone}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Conta BNS */}
        <div className="mt-6">
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Conta BNS
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Saldo e chaves PIX para depósito</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CompanyBnsAccountCard 
                companyId={companyId} 
                bnsCompanyId={company.bns_company_id} 
              />
            </CardContent>
          </Card>
        </div>

        {/* Informações Adicionais */}
        <div className="mt-6">
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Informações Adicionais
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Dados técnicos e configurações</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Criado em</p>
                    <p className="text-sm text-gray-600">
                      {new Date(company.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Calendar className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Atualizado em</p>
                    <p className="text-sm text-gray-600">
                      {new Date(company.updated_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                {company.advance_percentage && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Percent className="w-4 h-4 text-purple-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">% Adiantamento</p>
                      <p className="text-sm text-gray-600">{company.advance_percentage}%</p>
                    </div>
                  </div>
                )}

                {company.fee_percentage && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Percent className="w-4 h-4 text-orange-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">% Tarifa</p>
                      <p className="text-sm text-gray-600">{company.fee_percentage}%</p>
                    </div>
                  </div>
                )}

                {company.provider_id && (
                  <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                    <Handshake className="w-4 h-4 text-orange-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Provider</p>
                      <p className="text-sm text-gray-600">
                        {state.provider?.name || company.provider_id}
                        {company.provider_commission_percentage !== undefined && 
                          ` (Tarifa: ${company.provider_commission_percentage}%)`
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fundings Associados - Apenas para ADMIN */}
        {user?.role === 'ADMIN' && (
          <div className="mt-6">
            <CompanyFundingViewer companyId={companyId} />
          </div>
        )}
      </div>
    </MainLayout>
  )
} 