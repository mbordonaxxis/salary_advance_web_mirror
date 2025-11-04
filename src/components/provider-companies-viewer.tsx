'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { providersAPI } from '@/lib/client'
import { toast } from 'react-hot-toast'
import { Building2 } from 'lucide-react'

interface CompanyData {
  id: string
  name: string
  cnpj: string
  status?: string
  provider_commission_percentage?: number
  created_at: string
}

interface ProviderCompaniesViewerProps {
  providerId: string
}

export default function ProviderCompaniesViewer({ providerId }: ProviderCompaniesViewerProps) {
  const [companies, setCompanies] = useState<CompanyData[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      setLoading(true)
      const companiesData = await providersAPI.getCompanies(providerId) as any
      setCompanies(Array.isArray(companiesData) ? companiesData : [])
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      toast.error('Erro ao carregar empresas associadas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [providerId])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const getStatusBadge = (status?: string) => {
    if (!status) return null
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Ativo</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Inativo</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Empresas Associadas
              </CardTitle>
              <p className="text-gray-600 text-sm">Empresas vinculadas ao parceiro</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Empresas Associadas
            </CardTitle>
            <p className="text-gray-600 text-sm">Empresas vinculadas ao parceiro</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {companies.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="font-medium text-gray-700 mb-1">Nenhuma empresa associada</p>
            <p className="text-sm">Este parceiro não possui empresas vinculadas</p>
          </div>
        ) : (
          <div className="space-y-3">
            {companies.map((company) => (
              <div
                key={company.id}
                className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-gray-900">{company.name}</p>
                    {company.status && getStatusBadge(company.status)}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>CNPJ: {company.cnpj}</div>
                    {company.provider_commission_percentage !== undefined && (
                      <div>Tarifa: {company.provider_commission_percentage}%</div>
                    )}
                    <div>Associada em: {formatDate(company.created_at)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
