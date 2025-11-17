'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { companiesAPI, fundingsAPI } from '@/lib/api'
import { toast } from 'react-hot-toast'
import { DollarSign, Star } from 'lucide-react'

interface FundingAssignment {
  id: string
  company_id: string
  funding_id: string
  is_primary: boolean
  assigned_at: string
  status: string
  funding?: {
    id: string
    name: string
    code: string
    advance_fee: number
  }
}

interface CompanyFundingViewerProps {
  companyId: string
}

export default function CompanyFundingViewer({ companyId }: CompanyFundingViewerProps) {
  const [assignments, setAssignments] = useState<FundingAssignment[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      setLoading(true)
      const assignmentsData: any = await companiesAPI.getFundingAssignments(companyId)
      // Handle different response formats
      const data = Array.isArray(assignmentsData) 
        ? assignmentsData 
        : (assignmentsData?.data || assignmentsData?.items || [])
      setAssignments(data)
    } catch (error: any) {
      console.error('Erro ao carregar dados dos fundings:', error)
      // Não mostrar toast para não poluir a UI - apenas logar
      // Se for 404 ou empresa sem fundings, é normal
      if (error?.message && !error.message.includes('404')) {
        toast.error('Erro ao carregar dados dos fundings')
      }
      setAssignments([]) // Garantir que fica vazio em caso de erro
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [companyId])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  if (loading) {
    return (
      <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Fundings Associados
              </CardTitle>
              <p className="text-gray-600 text-sm">Fundings vinculados à empresa</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Fundings Associados
            </CardTitle>
            <p className="text-gray-600 text-sm">Fundings vinculados à empresa</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {assignments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="font-medium text-gray-700 mb-1">Nenhum funding associado</p>
            <p className="text-sm">Esta empresa não possui fundings associados</p>
          </div>
        ) : (
          <div className="space-y-3">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                {assignment.is_primary && (
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-gray-900">
                      {assignment.funding?.name || 'Funding não encontrado'}
                    </p>
                    {assignment.is_primary && (
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs">
                        Principal
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>Código: {assignment.funding?.code || 'N/A'}</div>
                    <div>Tarifa: {assignment.funding?.advance_fee || 0}%</div>
                    <div>Associado em: {formatDate(assignment.assigned_at)}</div>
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