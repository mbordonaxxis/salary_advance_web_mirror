'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Wallet, 
  Code, 
  Percent,
  Edit,
  ArrowLeft,
  Activity,
  Hash,
  Calendar,
  Shield,
  Key
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { fundingsAPI } from '@/lib/api'
import { FundingResponseDTO } from '@/types'

interface FundingDetailsState {
  funding: FundingResponseDTO | null
  loading: boolean
  error: string | null
}

export default function FundingDetailsPage() {
  const { user } = useAuthStore()
  const params = useParams()
  const router = useRouter()
  const fundingId = params.id as string

  const [state, setState] = useState<FundingDetailsState>({
    funding: null,
    loading: true,
    error: null
  })

  const loadFunding = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const response = await fundingsAPI.get(fundingId) as any
      const funding = response.data
      setState(prev => ({
        ...prev,
        funding,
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
    if (fundingId) {
      loadFunding()
    }
  }, [fundingId])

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
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Erro ao carregar funding</h1>
            <p className="text-gray-600 mb-4">{state.error}</p>
            <Button onClick={() => router.back()}>Voltar</Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!state.funding) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Funding não encontrado</h1>
            <Button onClick={() => router.back()}>Voltar</Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  const funding = state.funding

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
              <h1 className="text-2xl font-bold text-gray-900">{funding.name}</h1>
              <p className="text-gray-600">Detalhes do funding</p>
            </div>
          </div>
          <Button
            onClick={() => router.push(`/fundings/${funding.id}/edit`)}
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
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Informações Básicas
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Dados principais do funding</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Wallet className="w-4 h-4 text-purple-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Nome</p>
                    <p className="text-sm text-gray-600">{funding.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Code className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Código</p>
                    <p className="text-sm text-gray-600 font-mono">{funding.code}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Percent className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Tarifa de Adiantamento</p>
                    <p className="text-sm text-gray-600">{funding.advance_fee}%</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Status</p>
                    <div className="mt-1">{getStatusBadge(funding.status)}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configurações ONZ */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">
                    Configurações ONZ
                  </CardTitle>
                  <p className="text-gray-600 text-sm">Integração com ONZ</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Hash className="w-4 h-4 text-orange-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Client ID</p>
                    <p className="text-sm text-gray-600 font-mono">{funding.onz_client_id}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Key className="w-4 h-4 text-red-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Secret</p>
                    <p className="text-sm text-gray-600 font-mono">••••••••••••••••</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Key className="w-4 h-4 text-teal-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Chave PIX</p>
                    <p className="text-sm text-gray-600 font-mono">{funding.pix_key}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Informações Adicionais */}
        <div className="mt-6">
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Criado em</p>
                    <p className="text-sm text-gray-600">
                      {new Date(funding.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white/40 rounded-lg border border-white/30">
                  <Calendar className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Atualizado em</p>
                    <p className="text-sm text-gray-600">
                      {new Date(funding.updated_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
} 